module.exports = {
  contracts_directory: "./truffle/contracts",
  migrations_directory: "./truffle/migrations", 
  contracts_build_directory: "./client/src/contracts", // This will put compiled contracts where React can find them
  
  networks: {
    development: {
      host: "127.0.0.1",
      port: 7545,
      network_id: "*",
    },
  },

  mocha: {
    // timeout: 100000
  },

  compilers: {
    solc: {
      version: "0.6.0",
    }
  }
};