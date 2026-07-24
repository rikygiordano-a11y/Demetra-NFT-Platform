## 🔒 Sicurezza implementata

Il progetto utilizza diverse misure di sicurezza per garantire affidabilità, integrità e corretto funzionamento degli smart contract.

- Standard ERC-721 di OpenZeppelin.
- Gestione sicura dell'ownership tramite Ownable.
- Protezione contro attacchi di Reentrancy tramite ReentrancyGuard.
- Pattern Checks-Effects-Interactions.
- Utilizzo di `call()` per i trasferimenti di Ether.
- Sistema di rimborso automatico del precedente miglior offerente.
- Pattern `withdraw()` per il recupero sicuro dei fondi.
- Controlli sulle autorizzazioni delle operazioni sensibili.
- Validazione dello stato delle aste e delle offerte.
- Controllo della proprietà degli NFT prima dei trasferimenti.

---

## 🚀 Deploy Smart Contract

**Network utilizzata**

- Ethereum Sepolia Testnet

Smart Contract NFT

```text
0x20b7dc89cfab8603955159db960297bc1ca48e09
```

Il frontend React permette l'interazione completa con la blockchain tramite MetaMask.

Le operazioni vengono eseguite direttamente sugli smart contract deployati sulla rete Sepolia.

---

## ⚙️ Miglioramenti implementati

Durante la revisione finale del progetto sono stati introdotti numerosi miglioramenti sia lato Smart Contract che Frontend.

### Smart Contract

- Correzione della gestione delle aste senza offerte.
- Aggiornamento compatibile con OpenZeppelin v5.
- Introduzione di ReentrancyGuard.
- Utilizzo di `call()` al posto di `transfer()`.
- Implementazione del pattern `withdraw()` per il recupero sicuro dei fondi.
- Miglioramento della gestione dei rimborsi dei partecipanti alle aste.
- Controllo più rigoroso dello stato delle aste.
- Maggiore sicurezza nella gestione dei pagamenti.

### Frontend

- Eliminato completamente l'utilizzo del tipo `any`.
- Migliorata la tipizzazione TypeScript.
- Inserito uno stato di caricamento durante il recupero degli NFT.
- Migliorata la gestione del caricamento dei dati dalla blockchain.
- Codice più leggibile, tipizzato e facilmente manutenibile.

---

## ✅ Verifiche finali

Prima della consegna del progetto sono state eseguite tutte le verifiche di compilazione.

### Smart Contract

```bash
npx hardhat compile
```

Risultato:

- Compilazione completata con successo.
- Nessun errore Solidity.
- Typechain aggiornato correttamente.

### Frontend

```bash
cd frontend
npm run build
```

Risultato:

- Build completata con successo.
- Frontend pronto per la produzione.
- Nessun errore bloccante.
- Solo un warning relativo alla dimensione del bundle, che non compromette il funzionamento dell'applicazione.

---

## 🎯 Obiettivo del progetto

L'obiettivo del progetto è dimostrare lo sviluppo completo di una piattaforma NFT decentralizzata utilizzando tecnologie Web3 moderne.

Il progetto integra:

- Smart Contract Solidity
- Blockchain Ethereum
- Standard ERC-721
- Marketplace decentralizzato
- React + TypeScript
- Ethers.js
- MetaMask
- Hardhat
- OpenZeppelin
- Interazione blockchain frontend/backend

---

## 💻 Competenze dimostrate

Durante lo sviluppo del progetto sono state applicate competenze di:

- Sviluppo Smart Contract
- Solidity
- Gestione NFT ERC-721
- Blockchain Security
- React
- TypeScript
- Ethers.js
- Gestione MetaMask
- Hardhat
- Testing Smart Contract
- Integrazione Blockchain Frontend/Backend
- Ottimizzazione e manutenzione del codice
- Debug e correzione di Smart Contract

---

## 📂 Repository GitHub

Inserire qui il link della repository GitHub.

```text
https://github.com/rikygiordano-a11y/Demetra-NFT-Platform
```

---

## ✅ Conclusioni

Demetra NFT Marketplace rappresenta un progetto completo di sviluppo Web3 che integra blockchain Ethereum, smart contract Solidity e frontend React in un'unica piattaforma decentralizzata.

Il progetto dimostra la capacità di:

- progettare Smart Contract sicuri;
- sviluppare un frontend React integrato con MetaMask;
- gestire NFT ERC-721;
- implementare funzionalità di marketplace decentralizzato;
- applicare buone pratiche di sicurezza degli Smart Contract;
- utilizzare TypeScript con tipizzazione forte;
- integrare blockchain e frontend in modo professionale.

L'applicazione risulta compilabile, funzionante e pronta per essere presentata come progetto finale.