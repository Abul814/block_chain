const provider = new ethers.JsonRpcProvider(
  "http://127.0.0.1:7545"
);
async function connectWallet() {
  await window.ethereum.request({
    method: "eth_requestAccounts"
  });
}