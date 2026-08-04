import { createClient } from 'genlayer-js';
import { simulator } from 'genlayer-js/chains';
import { toHex, toRlp } from 'viem';

// Primary and fallback RPC endpoints for studionet
const RPC_ENDPOINTS = [
  import.meta.env.VITE_GENLAYER_RPC_URL || 'https://studio.genlayer.fastnode.io',
  'https://studionet.genlayer.fastnode.io',
  'https://studio.genlayer.com/api',
];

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

// Official GenLayer RLP Calldata Encoder
const BITS_IN_TYPE = 3;
const TYPE_SPECIAL = 0;
const TYPE_PINT = 1;
const TYPE_NINT = 2;
const TYPE_BYTES = 3;
const TYPE_STR = 4;
const TYPE_ARR = 5;
const TYPE_MAP = 6;
const SPECIAL_NULL = 0 << BITS_IN_TYPE | TYPE_SPECIAL;
const SPECIAL_FALSE = 1 << BITS_IN_TYPE | TYPE_SPECIAL;
const SPECIAL_TRUE = 2 << BITS_IN_TYPE | TYPE_SPECIAL;

function writeNum(to, data) {
  if (data === 0n) { to.push(0); return; }
  while (data > 0) {
    let cur = Number(data & 0x7fn);
    data >>= 7n;
    if (data > 0) cur |= 128;
    to.push(cur);
  }
}

function encodeNumWithType(to, data, type) {
  const res = (data << BigInt(BITS_IN_TYPE)) | BigInt(type);
  writeNum(to, res);
}

function encodeNum(to, data) {
  if (data >= 0n) {
    encodeNumWithType(to, data, TYPE_PINT);
  } else {
    encodeNumWithType(to, -data - 1n, TYPE_NINT);
  }
}

function compareString(l, r) {
  for (let i = 0; i < l.length && i < r.length; i++) {
    const cur = l.charCodeAt(i) - r.charCodeAt(i);
    if (cur !== 0) return cur;
  }
  return l.length - r.length;
}

function encodeMap(to, arr) {
  const newEntries = Array.from(arr, ([k, v]) => [
    Array.from(k, (x) => x.codePointAt(0)),
    new TextEncoder().encode(k),
    v
  ]);
  newEntries.sort((v1, v2) => compareString(String.fromCharCode(...v1[0]), String.fromCharCode(...v2[0])));
  encodeNumWithType(to, BigInt(newEntries.length), TYPE_MAP);
  for (const [_k, k, v] of newEntries) {
    writeNum(to, BigInt(k.length));
    for (const c of k) to.push(c);
    encodeImpl(to, v);
  }
}

function encodeImpl(to, data) {
  if (data === null || data === undefined) { to.push(SPECIAL_NULL); return; }
  if (data === true) { to.push(SPECIAL_TRUE); return; }
  if (data === false) { to.push(SPECIAL_FALSE); return; }
  switch (typeof data) {
    case 'number': encodeNum(to, BigInt(data)); return;
    case 'bigint': encodeNum(to, data); return;
    case 'string': {
      const str = new TextEncoder().encode(data);
      encodeNumWithType(to, BigInt(str.length), TYPE_STR);
      for (const c of str) to.push(c);
      return;
    }
    case 'object': {
      if (data instanceof Uint8Array) {
        encodeNumWithType(to, BigInt(data.length), TYPE_BYTES);
        for (const c of data) to.push(c);
      } else if (Array.isArray(data)) {
        encodeNumWithType(to, BigInt(data.length), TYPE_ARR);
        for (const c of data) encodeImpl(to, c);
      } else if (Object.getPrototypeOf(data) === Object.prototype) {
        const entries = Object.keys(data).map(k => [k, data[k]]);
        encodeMap(to, entries);
      }
      return;
    }
  }
}

export function encodeGenLayerCalldata(data) {
  const arr = [];
  encodeImpl(arr, data);
  return toRlp([new Uint8Array(arr)].map(p => toHex(p)));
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
      throw new Error('GenLayer Studio RPC returned 502 Bad Gateway. Network node is currently experiencing temporary maintenance. Please try again in a few moments.');
    }
    throw err;
  }
}

/**
 * Polls GenLayer RPC node until transaction status reaches FINALIZED or ACCEPTED.
 */
export async function waitForTransactionFinalization(txHash, onStatusUpdate) {
  const client = getGenLayerClient();
  const maxRetries = 45;
  const delayMs = 3000;

  for (let i = 0; i < maxRetries; i++) {
    try {
      const tx = await client.getTransaction({ hash: txHash });
      const status = tx?.status || 'PENDING';
      if (onStatusUpdate) onStatusUpdate(status);

      if (status === 'FINALIZED' || status === 'ACCEPTED') {
        return tx;
      }
    } catch (e) {
      // Retry silently during pending consensus
    }
    await new Promise((res) => setTimeout(res, delayMs));
  }

  throw new Error(`Transaction ${txHash} did not reach accepted finalization in time.`);
}

/**
 * Reads real on-chain batch details from contract get_batch(batch_id).
 */
export async function readOnChainBatch(batchId) {
  const client = getGenLayerClient();
  try {
    const rawResult = await client.readContract({
      address: GREENLEDGER_CONTRACT_ADDRESS,
      functionName: 'get_batch',
      args: [batchId],
    });
    return rawResult;
  } catch (err) {
    console.error('Failed to read on-chain batch:', err);
    return null;
  }
}

/**
 * Reads real on-chain balance from contract balance_of(account).
 */
export async function readOnChainBalance(accountAddress) {
  if (!accountAddress) return 0n;
  const client = getGenLayerClient();
  try {
    const rawBal = await client.readContract({
      address: GREENLEDGER_CONTRACT_ADDRESS,
      functionName: 'balance_of',
      args: [accountAddress],
    });
    if (typeof rawBal === 'bigint') return rawBal;
    if (typeof rawBal === 'string') {
      if (rawBal.startsWith('0x')) return BigInt(rawBal);
      return BigInt(rawBal);
    }
    return 0n;
  } catch (err) {
    console.error('Failed to read on-chain balance:', err);
    return 0n;
  }
}

/**
 * Reads all on-chain batches dynamically from contract get_batch_count and get_batch_id_at.
 */
export async function readAllOnChainBatches() {
  const client = getGenLayerClient();
  try {
    const rawCount = await client.readContract({
      address: GREENLEDGER_CONTRACT_ADDRESS,
      functionName: 'get_batch_count',
      args: [],
    });
    
    let count = 0;
    if (typeof rawCount === 'number') count = rawCount;
    else if (typeof rawCount === 'bigint') count = Number(rawCount);
    else if (typeof rawCount === 'string') count = parseInt(rawCount, 16) || parseInt(rawCount, 10) || 0;

    const list = [];
    for (let i = 0; i < count; i++) {
      const batchId = await client.readContract({
        address: GREENLEDGER_CONTRACT_ADDRESS,
        functionName: 'get_batch_id_at',
        args: [i],
      });
      if (batchId) {
        const batchData = await readOnChainBatch(batchId);
        if (batchData && Object.keys(batchData).length > 0) {
          list.push(batchData);
        }
      }
    }
    return list;
  } catch (err) {
    console.error('Failed to read on-chain batch list:', err);
    return [];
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
