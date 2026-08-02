import { createClient } from 'genlayer-js';
import { studionet } from 'genlayer-js/chains';

// Read contract addresses from Vite env variables
export const VERIFICATION_REGISTRY_ADDRESS = import.meta.env.VITE_VERIFICATION_REGISTRY_ADDRESS || '0x0000000000000000000000000000000000000000';
export const CREDIT_TOKEN_ADDRESS = import.meta.env.VITE_CREDIT_TOKEN_ADDRESS || '0x0000000000000000000000000000000000000000';

export const STUDIONET_CHAIN = studionet;

/**
 * Creates a GenLayer JS client connected to studionet with a user's wallet address.
 */
export function getGenLayerClient(userAddress) {
  return createClient({
    chain: studionet,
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
    // Code 4902 means the chain has not been added to MetaMask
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
