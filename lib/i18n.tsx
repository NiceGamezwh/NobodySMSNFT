'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Locale = 'zh' | 'en';

interface I18nContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string) => string;
}

const translations = {
  zh: {
    // Navigation
    'nav.mint': '铸造',
    'nav.myNfts': '我的NFT',
    'nav.bind': '绑定',
    'nav.admin': '管理',
    'nav.connectWallet': '连接钱包',
    'nav.connecting': '连接中...',
    'nav.copyAddress': '复制地址',
    'nav.copied': '已复制!',
    'nav.disconnect': '断开连接',

    // Home Page
    'home.slogan': '每个普通人都是独一无二的',
    'home.title': 'NobodySMS',
    'home.blindBox': '盲盒',
    'home.description': '加入独特个体社区。打开神秘盲盒，通过 Chainlink VRF 随机性发现您的稀有收藏品。',
    'home.howItWorks': '如何操作',
    'home.step1': '连接钱包并授权 USDC',
    'home.step2': '点击铸造打开盲盒',
    'home.step3': 'Chainlink VRF 决定您的 NFT 稀有度',
    'home.step4': '在画廊中查看您的 NFT',
    'home.networkInfo': '网络信息',
    'home.network': '网络',
    'home.payment': '支付',
    'home.randomness': '随机性',
    'home.contractAddress': '合约地址',
    'home.viewOnArbiscan': '在 Arbiscan 查看',

    // Mint Card
    'mint.title': '铸造盲盒',
    'mint.description': '打开盲盒获取随机 NobodySMS NFT',
    'mint.common': '普通',
    'mint.rare': '稀有',
    'mint.legendary': '传奇',
    'mint.price': '价格',
    'mint.yourBalance': '您的余额',
    'mint.connectWalletToMint': '连接钱包以铸造',
    'mint.soldOut': '已售罄',
    'mint.insufficientBalance': 'USDC 余额不足',
    'mint.approving': '授权中...',
    'mint.approveUsdc': '授权 USDC',
    'mint.minting': '铸造中...',
    'mint.minted': '铸造成功!',
    'mint.mintBlindBox': '铸造盲盒',

    // Contract Stats
    'stats.totalSupply': '总供应量',
    'stats.minted': '已铸造',
    'stats.mintProgress': '铸造进度',

    // My NFTs
    'myNfts.title': '我的 NFT',
    'myNfts.ownCount': '您拥有 {count} 个 NobodySMS NFT',
    'myNfts.refresh': '刷新',
    'myNfts.noNfts': '未找到 NFT',
    'myNfts.noNftsDesc': '您还没有 NobodySMS NFT。前往铸造页面获取您的第一个盲盒！',
    'myNfts.mintNow': '立即铸造',
    'myNfts.connectWallet': '连接钱包',
    'myNfts.connectWalletDesc': '请连接钱包查看您的 NFT',

    // Bind Page
    'bind.title': '绑定用户ID',
    'bind.description': '将您的钱包地址关联到 NobodySMS 平台用户ID',
    'bind.wallet': '钱包',
    'bind.nftsOwned': '拥有 NFT',
    'bind.boundUserId': '已绑定用户ID',
    'bind.notBound': '未绑定',
    'bind.nftRequired': '需要 NFT',
    'bind.nftRequiredDesc': '您需要拥有至少一个 NFT 才能绑定用户ID。',
    'bind.newUserId': '新用户ID',
    'bind.userId': '用户ID',
    'bind.enterUserId': '输入您的平台用户ID',
    'bind.userIdHint': '输入64位十六进制用户ID的十进制数',
    'bind.changing': '变更中...',
    'bind.binding': '绑定中...',
    'bind.success': '成功!',
    'bind.changeBind': '变更绑定',
    'bind.bindUserId': '绑定用户ID',
    'bind.aboutBinding': '关于绑定',
    'bind.aboutBindingHint1': '绑定将您的钱包与平台账户关联',
    'bind.aboutBindingHint2': '您可以随时更改绑定',
    'bind.aboutBindingHint3': '一个钱包只能绑定一个用户ID',
    'bind.connectWallet': '连接钱包',
    'bind.connectWalletDesc': '请连接钱包以绑定您的用户ID',

    // Admin Page
    'admin.title': '管理面板',
    'admin.description': '管理 NobodySMS 合约设置',
    'admin.contractStats': '合约统计',
    'admin.totalMinted': '已铸造',
    'admin.maxSupply': '最大供应量',
    'admin.contract': '合约',
    'admin.owner': '所有者',
    'admin.vrfSubscription': 'VRF 订阅',
    'admin.withdrawUsdc': '提取 USDC',
    'admin.withdrawDesc': '提取铸造累积的 USDC',
    'admin.contractBalance': '合约余额',
    'admin.withdrawing': '提取中...',
    'admin.withdrawAll': '全部提取',
    'admin.transferOwnership': '转移所有权',
    'admin.transferDesc': '将合约所有权转移到新地址',
    'admin.newOwnerAddress': '新所有者地址',
    'admin.transferring': '转移中...',
    'admin.initiateTransfer': '发起转移',
    'admin.transferNote': '注意：新所有者必须调用 acceptOwnership() 完成转移',
    'admin.vrfSettings': 'VRF 设置',
    'admin.vrfDesc': '配置 Chainlink VRF 协调器',
    'admin.currentCoordinator': '当前协调器',
    'admin.keyHash': 'Key Hash',
    'admin.newVrfCoordinator': '新 VRF 协调器',
    'admin.updating': '更新中...',
    'admin.updateCoordinator': '更新协调器',
    'admin.queryNftBinding': '查询NFT绑定',
    'admin.queryNftBindingDesc': '输入Token ID查询该NFT持有者及其绑定的用户ID',
    'admin.tokenId': 'Token ID',
    'admin.enterTokenId': '输入NFT的Token ID',
    'admin.query': '查询',
    'admin.querying': '查询中...',
    'admin.queryResult': '查询结果',
    'admin.nftRarity': 'NFT稀有度',
    'admin.nftOwner': 'NFT持有者',
    'admin.ownerBoundUserId': '持有者绑定的用户ID',
    'admin.notBound': '未绑定',
    'admin.tokenNotExist': '该Token ID不存在',
    'admin.accessRequired': '需要管理员权限',
    'admin.accessRequiredDesc': '请连接钱包访问管理面板',
    'admin.accessDenied': '拒绝访问',
    'admin.accessDeniedDesc': '只有合约所有者可以访问此面板',

    // NFT Card
    'nft.tokenId': 'Token ID',
    'nft.transfer': '转移',
    'nft.transferTo': '转移到',
    'nft.enterAddress': '输入接收地址',
    'nft.cancel': '取消',
    'nft.confirm': '确认',
    'nft.transferring': '转移中...',

    // Toast Messages
    'toast.usdcApproved': 'USDC 授权成功！',
    'toast.mintSuccess': 'NFT 铸造成功！等待 VRF 揭示稀有度...',
    'toast.bindSuccess': '用户ID 绑定成功！',
    'toast.withdrawSuccess': 'USDC 提取成功！',
    'toast.transferInitiated': '所有权转移已发起！新所有者需要调用 acceptOwnership。',
    'toast.coordinatorUpdated': 'VRF 协调器已更新！',
    'toast.approvalFailed': '授权失败：',
    'toast.mintFailed': '铸造失败：',
    'toast.bindFailed': '绑定失败：',
    'toast.enterUserId': '请输入用户ID',
    'toast.invalidAddress': '无效地址',
    'toast.withdrawFailed': '提取失败：',
    'toast.transferFailed': '转移失败：',
    'toast.updateFailed': '更新失败：',
    'toast.loadFailed': '加载 NFT 失败，请重试。',
  },
  en: {
    // Navigation
    'nav.mint': 'Mint',
    'nav.myNfts': 'My NFTs',
    'nav.bind': 'Bind',
    'nav.admin': 'Admin',
    'nav.connectWallet': 'Connect Wallet',
    'nav.connecting': 'Connecting...',
    'nav.copyAddress': 'Copy Address',
    'nav.copied': 'Copied!',
    'nav.disconnect': 'Disconnect',

    // Home Page
    'home.slogan': 'EVERY NOBODY IS SOMEBODY',
    'home.title': 'NobodySMS',
    'home.blindBox': 'BlindBox',
    'home.description': 'Join the community of unique individuals. Open a mystery blind box and discover your rare collectible with Chainlink VRF powered randomness.',
    'home.howItWorks': 'How it works',
    'home.step1': 'Connect your wallet and approve USDC',
    'home.step2': 'Click Mint to open a blind box',
    'home.step3': 'Chainlink VRF determines your NFT rarity',
    'home.step4': 'View your NFT in the gallery',
    'home.networkInfo': 'Network Info',
    'home.network': 'Network',
    'home.payment': 'Payment',
    'home.randomness': 'Randomness',
    'home.contractAddress': 'Contract Address',
    'home.viewOnArbiscan': 'View on Arbiscan',

    // Mint Card
    'mint.title': 'Mint Blind Box',
    'mint.description': 'Open a blind box to receive a random NobodySMS NFT',
    'mint.common': 'Common',
    'mint.rare': 'Rare',
    'mint.legendary': 'Legendary',
    'mint.price': 'Price',
    'mint.yourBalance': 'Your Balance',
    'mint.connectWalletToMint': 'Connect your wallet to mint',
    'mint.soldOut': 'Sold Out',
    'mint.insufficientBalance': 'Insufficient USDC Balance',
    'mint.approving': 'Approving...',
    'mint.approveUsdc': 'Approve USDC',
    'mint.minting': 'Minting...',
    'mint.minted': 'Minted!',
    'mint.mintBlindBox': 'Mint Blind Box',

    // Contract Stats
    'stats.totalSupply': 'Total Supply',
    'stats.minted': 'Minted',
    'stats.mintProgress': 'Mint Progress',

    // My NFTs
    'myNfts.title': 'My NFTs',
    'myNfts.ownCount': 'You own {count} NobodySMS NFTs',
    'myNfts.refresh': 'Refresh',
    'myNfts.noNfts': 'No NFTs Found',
    'myNfts.noNftsDesc': "You don't have any NobodySMS NFTs yet. Head to the mint page to get your first blind box!",
    'myNfts.mintNow': 'Mint Now',
    'myNfts.connectWallet': 'Connect Wallet',
    'myNfts.connectWalletDesc': 'Please connect your wallet to view your NFTs',

    // Bind Page
    'bind.title': 'Bind User ID',
    'bind.description': 'Link your wallet address to your NobodySMS platform User ID',
    'bind.wallet': 'Wallet',
    'bind.nftsOwned': 'NFTs Owned',
    'bind.boundUserId': 'Bound User ID',
    'bind.notBound': 'Not bound',
    'bind.nftRequired': 'NFT Required',
    'bind.nftRequiredDesc': 'You need to own at least one NFT to bind a User ID.',
    'bind.newUserId': 'New User ID',
    'bind.userId': 'User ID',
    'bind.enterUserId': 'Enter your platform User ID',
    'bind.userIdHint': 'Enter the 64-bit hex User ID as a decimal number',
    'bind.changing': 'Changing...',
    'bind.binding': 'Binding...',
    'bind.success': 'Success!',
    'bind.changeBind': 'Change Binding',
    'bind.bindUserId': 'Bind User ID',
    'bind.aboutBinding': 'About Binding',
    'bind.aboutBindingHint1': 'Binding links your wallet to your platform account',
    'bind.aboutBindingHint2': 'You can change your binding at any time',
    'bind.aboutBindingHint3': 'One wallet can only be bound to one User ID',
    'bind.connectWallet': 'Connect Wallet',
    'bind.connectWalletDesc': 'Please connect your wallet to bind your User ID',

    // Admin Page
    'admin.title': 'Admin Panel',
    'admin.description': 'Manage NobodySMS contract settings',
    'admin.contractStats': 'Contract Stats',
    'admin.totalMinted': 'Total Minted',
    'admin.maxSupply': 'Max Supply',
    'admin.contract': 'Contract',
    'admin.owner': 'Owner',
    'admin.vrfSubscription': 'VRF Subscription',
    'admin.withdrawUsdc': 'Withdraw USDC',
    'admin.withdrawDesc': 'Withdraw accumulated USDC from minting',
    'admin.contractBalance': 'Contract Balance',
    'admin.withdrawing': 'Withdrawing...',
    'admin.withdrawAll': 'Withdraw All',
    'admin.transferOwnership': 'Transfer Ownership',
    'admin.transferDesc': 'Transfer contract ownership to a new address',
    'admin.newOwnerAddress': 'New Owner Address',
    'admin.transferring': 'Transferring...',
    'admin.initiateTransfer': 'Initiate Transfer',
    'admin.transferNote': 'Note: New owner must call acceptOwnership() to complete transfer',
    'admin.vrfSettings': 'VRF Settings',
    'admin.vrfDesc': 'Configure Chainlink VRF coordinator',
    'admin.currentCoordinator': 'Current Coordinator',
    'admin.keyHash': 'Key Hash',
    'admin.newVrfCoordinator': 'New VRF Coordinator',
    'admin.updating': 'Updating...',
    'admin.updateCoordinator': 'Update Coordinator',
    'admin.queryNftBinding': 'Query NFT Binding',
    'admin.queryNftBindingDesc': 'Enter Token ID to query NFT owner and their bound User ID',
    'admin.tokenId': 'Token ID',
    'admin.enterTokenId': 'Enter NFT Token ID',
    'admin.query': 'Query',
    'admin.querying': 'Querying...',
    'admin.queryResult': 'Query Result',
    'admin.nftRarity': 'NFT Rarity',
    'admin.nftOwner': 'NFT Owner',
    'admin.ownerBoundUserId': 'Owner Bound User ID',
    'admin.notBound': 'Not bound',
    'admin.tokenNotExist': 'Token ID does not exist',
    'admin.accessRequired': 'Admin Access Required',
    'admin.accessRequiredDesc': 'Please connect your wallet to access the admin panel',
    'admin.accessDenied': 'Access Denied',
    'admin.accessDeniedDesc': 'Only the contract owner can access this panel',

    // NFT Card
    'nft.tokenId': 'Token ID',
    'nft.transfer': 'Transfer',
    'nft.transferTo': 'Transfer to',
    'nft.enterAddress': 'Enter recipient address',
    'nft.cancel': 'Cancel',
    'nft.confirm': 'Confirm',
    'nft.transferring': 'Transferring...',

    // Toast Messages
    'toast.usdcApproved': 'USDC approved successfully!',
    'toast.mintSuccess': 'NFT minted! Waiting for VRF to reveal rarity...',
    'toast.bindSuccess': 'User ID bound successfully!',
    'toast.withdrawSuccess': 'USDC withdrawn successfully!',
    'toast.transferInitiated': 'Ownership transfer initiated! New owner must call acceptOwnership.',
    'toast.coordinatorUpdated': 'VRF Coordinator updated!',
    'toast.approvalFailed': 'Approval failed: ',
    'toast.mintFailed': 'Mint failed: ',
    'toast.bindFailed': 'Binding failed: ',
    'toast.enterUserId': 'Please enter a User ID',
    'toast.invalidAddress': 'Invalid address',
    'toast.withdrawFailed': 'Withdrawal failed: ',
    'toast.transferFailed': 'Transfer failed: ',
    'toast.updateFailed': 'Update failed: ',
    'toast.loadFailed': 'Failed to load NFTs. Please try again.',
  },
};

const I18nContext = createContext<I18nContextType | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('zh');

  useEffect(() => {
    // Check browser language on mount
    const browserLang = navigator.language.toLowerCase();
    const savedLocale = localStorage.getItem('locale') as Locale | null;
    
    if (savedLocale && (savedLocale === 'zh' || savedLocale === 'en')) {
      setLocaleState(savedLocale);
    } else if (browserLang.startsWith('zh')) {
      setLocaleState('zh');
    } else {
      setLocaleState('zh'); // Default to Chinese
    }
  }, []);

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale);
    localStorage.setItem('locale', newLocale);
  };

  const t = (key: string): string => {
    return translations[locale][key as keyof typeof translations['zh']] || key;
  };

  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
}
