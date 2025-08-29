import React, { Component } from "react";
import ItemManager from "./contracts/ItemManager.json";
import getWeb3 from "./getWeb3";
import "./App.css";

class App extends Component {
  state = { cost: 0, itemName: "exampleItem1", loaded: false, contractAddress: null };

  componentDidMount = async () => {
    try {
      this.web3 = await getWeb3();
      this.accounts = await this.web3.eth.getAccounts();
      const networkId = await this.web3.eth.net.getId();
      
      console.log("Accounts:", this.accounts);
      console.log("Network ID:", networkId);
      
      // Check if contract is deployed to this network
      if (!ItemManager.networks[networkId]) {
        throw new Error("Contract not deployed on this network");
      }
      
      this.itemManager = new this.web3.eth.Contract(
        ItemManager.abi,
        ItemManager.networks[networkId].address
      );
      
      console.log("ItemManager contract address:", ItemManager.networks[networkId].address);
      
      this.listenToPaymentEvent();
      this.setState({ loaded: true, contractAddress: ItemManager.networks[networkId].address });
    } catch (error) {
      console.error("Error loading web3 or contracts:", error);
      alert("Failed to load web3, accounts, or contract. Check console for details.");
    }
  };

  listenToPaymentEvent = () => {
    let self = this;
    this.itemManager.events.SupplyChainStep().on("data", async function(evt) {
      console.log("Event received:", evt);
      if(evt.returnValues._step === '1') {
        let item = await self.itemManager.methods.items(evt.returnValues._itemIndex).call();
        alert("Item " + item._identifier + " was paid, deliver it now!");
      }
    }).on("error", console.error);
  };

  handleInputChange = (event) => {
    const target = event.target;
    const value = target.type === 'checkbox' ? target.checked : target.value;
    const name = target.name;
    this.setState({ [name]: value });
  };

  handleSubmit = async () => {
    const { cost, itemName } = this.state;
    try {
      console.log("Creating item with:", itemName, cost);
      
      // First estimate gas
      const gasEstimate = await this.itemManager.methods.createItem(itemName, cost)
        .estimateGas({ from: this.accounts[0] });
      
      console.log("Gas estimate:", gasEstimate);
      
      const result = await this.itemManager.methods.createItem(itemName, cost).send({ 
        from: this.accounts[0],
        gas: Math.round(gasEstimate * 1.5) // Add 50% buffer
      });
      
      console.log("Transaction result:", result);
      alert("Send " + cost + " Wei to " + result.events.SupplyChainStep.returnValues._address);
    } catch (error) {
      console.error("Error creating item:", error);
      
      // Try to get more detailed error message
      if (error.message) {
        alert("Error: " + error.message);
      } else if (error.data && error.data.message) {
        alert("Error: " + error.data.message);
      } else {
        alert("Unknown error occurred. Check console for details.");
      }
    }
  };

  render() {
    if (!this.state.loaded) {
      return <div>Loading Web3, accounts, and contract...</div>;
    }
    return (
      <div className="App">
        <h1>Simply Payment/Supply Chain Example!</h1>
        <h2>Items</h2>
        <p>Contract Address: {this.state.contractAddress}</p>
        <p>Account: {this.accounts[0]}</p>
        <h2>Add Element</h2>
        Cost: <input type="text" name="cost" value={this.state.cost} onChange={this.handleInputChange} />
        Item Name: <input type="text" name="itemName" value={this.state.itemName} onChange={this.handleInputChange} />
        <button type="button" onClick={this.handleSubmit}>Create new Item</button>
      </div>
    );
  }
}

export default App;