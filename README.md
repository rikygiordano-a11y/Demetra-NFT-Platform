# 🌱 Demetra NFT Marketplace

## 📌 Descrizione del progetto

Demetra NFT Marketplace è una piattaforma decentralizzata sviluppata sulla blockchain Ethereum che permette la creazione, gestione, visualizzazione, acquisto e trasferimento di NFT ERC-721 collegati alle collezioni sostenibili del brand Demetra.

Il progetto è stato sviluppato utilizzando Solidity, Hardhat, React, TypeScript ed Ethers.js, con deploy sulla rete Ethereum Sepolia.

L’obiettivo della piattaforma è simulare un marketplace Web3 moderno dedicato al settore fashion e sostenibilità, consentendo agli utenti di interagire direttamente con smart contract tramite MetaMask.

---

# 🚀 Funzionalità implementate

## ✅ Connessione wallet MetaMask

L’utente può collegare il proprio wallet Ethereum tramite MetaMask per interagire con il marketplace decentralizzato.

---

## ✅ Creazione NFT ERC-721

L’admin Demetra può creare nuovi NFT associando:

- Token URI
- Prezzo NFT in ETH

Ogni NFT viene mintato direttamente sulla blockchain Ethereum Sepolia.

---

## ✅ Visualizzazione NFT in vendita

La piattaforma mostra:

- Token ID
- URI NFT
- Prezzo
- Proprietario
- Stato di vendita

Gli NFT vengono caricati direttamente dal contratto smart contract.

---

## ✅ Dettaglio NFT

L’utente può visualizzare i dettagli completi di uno specifico NFT inserendo il Token ID.

La piattaforma recupera:

- URI
- Prezzo
- Stato vendita
- Proprietario

direttamente dalla blockchain.

---

## ✅ Acquisto NFT

Gli utenti possono acquistare NFT in vendita pagando il prezzo impostato nello smart contract.

Il trasferimento di proprietà avviene automaticamente tramite funzione Solidity.

---

## ✅ Storico acquisti

Il contratto salva lo storico degli NFT acquistati dal wallet collegato.

La piattaforma permette di visualizzare:

- NFT acquistati
- Storico personale utente

---

## ✅ Trasferimento NFT

Il proprietario di un NFT può trasferire il token verso un altro indirizzo Ethereum.

La funzione utilizza il trasferimento sicuro ERC-721.

---

## ✅ Sistema aste NFT

Il progetto include anche un contratto separato chiamato `DemetraAuction.sol` dedicato alla gestione delle aste NFT.

La piattaforma supporta:

- creazione aste;
- prezzo minimo;
- durata asta;
- gestione offerte;
- riscatto NFT finale.

---

# 🛠️ Tecnologie utilizzate

## Blockchain & Smart Contract

- Solidity
- OpenZeppelin ERC-721
- Hardhat
- Ethereum Sepolia

---

## Frontend Web3

- React
- TypeScript
- Vite
- Ethers.js

---

## Wallet & Deploy

- MetaMask
- Sepolia Testnet

---

# 📂 Struttura del progetto

```bash
Demetra-NFT-Platform/
│
├── contracts/
│   ├── DemetraNFT.sol
│   └── DemetraAuction.sol
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── contracts.ts
│   │   └── App.css
│
├── scripts/
├── test/
├── hardhat.config.ts
└── README.md
```

---

# 🔐 Sicurezza implementata

Il progetto utilizza:

- standard ERC-721 OpenZeppelin;
- controlli ownership;
- validazione acquisti;
- verifica disponibilità NFT;
- gestione sicura trasferimenti;
- connessione wallet tramite MetaMask.

---

# 🧪 Test eseguiti

## ✅ Test creazione NFT

Verifica del corretto mint NFT e assegnazione ownership.

---

## ✅ Test acquisto NFT

Verifica pagamento ETH e trasferimento proprietà.

---

## ✅ Test caricamento NFT

Verifica caricamento NFT dal contratto al frontend React.

---

## ✅ Test dettagli NFT

Verifica recupero URI, prezzo e owner tramite Token ID.

---

## ✅ Test trasferimento NFT

Verifica trasferimento corretto verso un altro wallet Ethereum.

---

# 🌐 Deploy Smart Contract

## Network utilizzata

Ethereum Sepolia Testnet

---

## Smart Contract NFT

```text
0x20aD7dcB9Cfd0B60359515DB9e69207bc1e048e9
```

---

# 💻 Frontend decentralizzato

Il frontend React permette l’interazione completa con la blockchain tramite MetaMask.

Le operazioni vengono eseguite direttamente sul contratto Solidity deployato su Sepolia.

---

# 🎯 Obiettivo del progetto

L’obiettivo del progetto è dimostrare lo sviluppo completo di una piattaforma NFT decentralizzata utilizzando tecnologie Web3 moderne.

Il progetto unisce:

- smart contract Solidity;
- frontend React;
- connessione blockchain;
- gestione NFT ERC-721;
- marketplace decentralizzato;
- integrazione MetaMask.

---

# 📈 Competenze dimostrate

Durante lo sviluppo del progetto sono state applicate competenze di:

- sviluppo smart contract;
- programmazione Solidity;
- gestione NFT ERC-721;
- deploy blockchain;
- sviluppo frontend React;
- integrazione Web3;
- utilizzo Ethers.js;
- utilizzo Hardhat;
- gestione MetaMask;
- interazione blockchain frontend/backend.

---

# 🔗 Repository GitHub

Inserire qui il link della repository GitHub:

```text
https://github.com/rikygiordano-a11y/Demetra-NFT-Platform.git
```

---

# 🏁 Conclusioni

Demetra NFT Marketplace rappresenta un progetto completo di sviluppo Web3 che integra blockchain Ethereum, smart contract Solidity e frontend React in un’unica piattaforma decentralizzata moderna.

Il progetto dimostra la capacità di sviluppare applicazioni decentralizzate reali utilizzando standard professionali del mondo blockchain e NFT.

L’integrazione tra smart contract, MetaMask e frontend React permette agli utenti di interagire direttamente con la blockchain in modo semplice, sicuro e trasparente.