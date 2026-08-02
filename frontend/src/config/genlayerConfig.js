import { createClient } from 'genlayer-js';
import { simulator } from 'genlayer-js/chains';

// Define studionet configuration
export const studionet = {
  ...simulator,
  id: simulator?.id || 61718,
  name: 'GenLayer Studionet',
  rpcUrls: {
    default: {
      http: [import.meta.env.VITE_GENLAYER_RPC_URL || 'https://studio.genlayer.fastnode.io'],
    },
  },
};

// Contract Address on GenLayer studionet
export const GREENLEDGER_CONTRACT_ADDRESS = 
  import.meta.env.VITE_CONTRACT_ADDRESS || 
  import.meta.env.VITE_GREENLEDGER_CONTRACT_ADDRESS || 
  '0x4eD14BE80bdf1663bb1AEeC3302f88dC358d78E6';

export const STUDIONET_CHAIN = studionet;

/**
 * Creates a GenLayer JS client connected to studionet with a user's wallet address.
 */
export function getGenLayerClient(userAddress) {
  return createClient({
    chain: simulator,
    account: userAddress,
  });
}

/**
 * Ensures user's MetaMask is connected to GenLayer Studionet network.
 */
export async function connectMetaMaskNetwork() {
  if (!window.ethereum) {
    throw new Error('MetaMask is not installed. Please install MetaMask to use GreenLedger.');
  }

  const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
  const userAddress = accounts[0];

  const targetChainIdHex = `0x${studionet.id.toString(16)}`;

  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: targetChainIdHex }],
    });
  } catch (switchError) {
    if (switchError.code === 4902) {
      try {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: targetChainIdHex,
              chainName: studionet.name || 'GenLayer Studionet',
              rpcUrls: [studionet.rpcUrls.default.http[0]],
              nativeCurrency: {
                name: 'GEN',
                symbol: 'GEN',
                decimals: 18,
              },
              blockExplorerUrls: [studionet.blockExplorers?.default?.url || 'https://studio.genlayer.fastnode.io/explorer'],
            },
          ],
        });
      } catch (addError) {
        throw new Error(`Failed to add GenLayer studionet network to MetaMask: ${addError.message}`);
      }
    } else {
      throw switchError;
    }
  }

  return { userAddress, chainId: studionet.id };
}
