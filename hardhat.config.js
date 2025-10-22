export default {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    ethereum: {
      url: process.env.ETH_RPC_URL,
    },
    bsc: {
      url: process.env.BSC_RPC_URL,
    },
    base: {
      url: process.env.BASE_RPC_URL,
    },
  },
}
