import { createClient } from 'genlayer-js';
import { simulator } from 'genlayer-js/chains';
import { toHex, toRlp } from 'viem';

// Primary and fallback RPC endpoints for studionet
const RPC_ENDPOINTS = [
  import.meta.env.VITE_GENLAYER_RPC_URL || 'https://studio.genlayer.fastnode.io',
  'https://studionet.genlayer.fastnode.io',
  'https://studio.genlayer.com/api',
];

// Define studionet configuration with fallback RPC list
export const studionet = {
  ...simulator,
  id: simulator?.id || 61718,
  name: 'GenLayer Studionet',
  rpcUrls: {
    default: {
      http: RPC_ENDPOINTS,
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
 * Creates a GenLayer JS client connected to studionet.
 */
export function getGenLayerClient() {
  return createClient({
    chain: studionet,
    endpoint: RPC_ENDPOINTS[0],
  });
}

/**
 * Encodes GenLayer calldata for Intelligent Contract methods.
 */
export function encodeGenLayerCalldata(data) {
  const arr = [];
  
  function writeNum(to, val) {
    if (val === 0n) { to.push(0); return; }
    while (val > 0) {
      let cur = Number(val & 0x7fn);
      val >>= 7n;
      if (val > 0) cur |= 128;
      to.push(cur);
    }
  }

  function encodeNumWithType(to, val, type) {
    const res = (val << 3n) | BigInt(type);
    writeNum(to, res);
  }

  function encodeImpl(to, item) {
    if (item === null || item === undefined) { to.push(0); return; }
    if (item === true) { to.push(16); return; }
    if (item === false) { to.push(8); return; }
    
    switch (typeof item) {
      case 'number': {
        const bigVal = BigInt(item);
        encodeNumWithType(to, bigVal >= 0n ? bigVal : -bigVal, bigVal >= 0n ? 1 : 2);
        return;
      }
      case 'bigint': {
        encodeNumWithType(to, item >= 0n ? item : -item, item >= 0n ? 1 : 2);
        return;
      }
      case 'string': {
        const strBytes = new TextEncoder().encode(item);
        encodeNumWithType(to, BigInt(strBytes.length), 4);
        for (const b of strBytes) to.push(b);
        return;
      }
      case 'object': {
        if (Array.isArray(item)) {
          encodeNumWithType(to, BigInt(item.length), 5);
          for (const el of item) encodeImpl(to, el);
        }
        return;
      }
    }
  }

  encodeImpl(arr, data);
  const encodedBytes = new Uint8Array(arr);
  return toRlp([encodedBytes].map((param) => toHex(param)));
}

/**
 * Sends a write transaction signed by user's MetaMask wallet on studionet.
 */
export async function writeContractWithMetaMask({ address, functionName, args, userAddress }) {
  if (!window.ethereum) {
    throw new Error('MetaMask is not installed.');
  }

  const encodedData = encodeGenLayerCalldata({ method: functionName, args });

  try {
    const txHash = await window.ethereum.request({
      method: 'eth_sendTransaction',
      params: [
        {
          from: userAddress,
          to: address,
          data: encodedData,
        },
      ],
    });
    return txHash;
  } catch (err) {
    if (err.message && err.message.includes('502')) {
      throw new Error('GenLayer Studio RPC returned 502 Bad Gateway. The hosted network node is currently experiencing temporary maintenance. Please try again in a few moments.');
    }
    throw err;
  }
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
              rpcUrls: RPC_ENDPOINTS,
              nativeCurrency: {
                name: 'GEN',
                symbol: 'GEN',
                decimals: 18,
              },
              blockExplorerUrls: ['https://studio.genlayer.fastnode.io/explorer'],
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
