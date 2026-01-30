import { http, createConfig } from 'wagmi';
import { arbitrum } from 'wagmi/chains';
import { injected, coinbaseWallet } from 'wagmi/connectors';
import { ALCHEMY_RPC_URL } from './contract';

export const config = createConfig({
  chains: [arbitrum],
  connectors: [
    injected(),
    coinbaseWallet({ appName: 'NobodySMS BlindBox' }),
  ],
  transports: {
    [arbitrum.id]: http(ALCHEMY_RPC_URL),
  },
});
