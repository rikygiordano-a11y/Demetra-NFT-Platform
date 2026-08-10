# 🌱 Demetra NFT Marketplace

Demetra NFT Marketplace è una piattaforma Web3 decentralizzata sviluppata per la creazione, visualizzazione, compravendita e gestione di NFT sulla blockchain Ethereum.

Il progetto integra Smart Contract Solidity con un frontend sviluppato in React e TypeScript, permettendo agli utenti di interagire direttamente con la blockchain tramite MetaMask.

Il progetto è stato sviluppato e testato sulla rete Ethereum Sepolia Testnet.

---

## ✨ Funzionalità principali

La piattaforma permette di:

- Creare NFT ERC-721.
- Visualizzare automaticamente gli NFT presenti nel Marketplace.
- Visualizzare proprietario e prezzo degli NFT.
- Acquistare NFT utilizzando ETH.
- Trasferire NFT ad altri wallet.
- Visualizzare gli NFT associati al proprio wallet.
- Creare e gestire aste decentralizzate.
- Visualizzare le aste attive.
- Effettuare offerte in ETH.
- Gestire il rimborso degli offerenti.
- Recuperare NFT da aste terminate senza offerte.
- Ritirare in sicurezza i fondi disponibili.
- Collegare MetaMask alla piattaforma.
- Mantenere la connessione del wallet anche dopo il refresh della pagina.

---

# 🛒 Marketplace

Il Marketplace recupera direttamente dalla blockchain gli NFT creati tramite lo Smart Contract `DemetraNFT`.

Per ogni NFT vengono visualizzati:

- Token ID.
- Proprietario.
- Prezzo.
- Stato di vendita.
- Informazioni della collezione.

Gli NFT disponibili possono essere acquistati direttamente dal frontend tramite MetaMask.

---

# 🔨 Sistema di aste

La piattaforma integra uno Smart Contract dedicato alla gestione delle aste NFT.

Il frontend permette di visualizzare le aste create direttamente sulla blockchain.

Per ogni asta vengono mostrati:

- NFT associato.
- Venditore.
- Prezzo minimo.
- Migliore offerta.
- Scadenza.
- Stato dell'asta.

Gli utenti possono inserire un'offerta in ETH direttamente dall'interfaccia.

Il sistema gestisce inoltre:

- rilanci;
- rimborsi;
- fondi ritirabili;
- chiusura delle aste;
- recupero degli NFT nel caso di aste terminate senza offerte.

---

# 👛 Connessione MetaMask

Il frontend utilizza MetaMask per permettere agli utenti di collegare il proprio wallet Ethereum.

La connessione del wallet viene rilevata automaticamente e mantenuta anche dopo il refresh della pagina, migliorando l'esperienza utente.

Le operazioni che richiedono una transazione vengono confermate direttamente tramite MetaMask.

---

# 🛠️ Tecnologie utilizzate

### Smart Contract

- Solidity
- Ethereum
- ERC-721
- OpenZeppelin
- Hardhat
- ReentrancyGuard
- Ownable

### Frontend

- React
- TypeScript
- Ethers.js
- Vite
- MetaMask

### Blockchain

- Ethereum Sepolia Testnet

### Deploy

- Vercel
- GitHub

---

# 🔒 Sicurezza implementata

Il progetto utilizza diverse misure di sicurezza per garantire affidabilità, integrità e corretto funzionamento degli Smart Contract.

- Standard ERC-721 di OpenZeppelin.
- Gestione sicura dell'ownership tramite `Ownable`.
- Protezione contro attacchi di Reentrancy tramite `ReentrancyGuard`.
- Pattern Checks-Effects-Interactions.
- Utilizzo di `call()` per i trasferimenti di Ether.
- Sistema di rimborso sicuro tramite pattern pull-withdraw.
- Pattern `withdraw()` per il recupero sicuro dei fondi.
- Controlli sulle autorizzazioni delle operazioni sensibili.
- Validazione dello stato delle aste e delle offerte.
- Controllo della proprietà degli NFT prima dei trasferimenti.
- Gestione sicura dei fondi tramite `pendingWithdrawals`.

---

# 🚀 Deploy Smart Contract

## Network utilizzata

**Ethereum Sepolia Testnet**

### DemetraNFT

```text
0xa43Ae153e086b69090fa98C64891f2654651Fced
```

### DemetraAuction

```text
0x343D23Fc27f2105AFD72052453b83FCeD6E25F92
```

Il frontend React interagisce direttamente con questi Smart Contract tramite Ethers.js e MetaMask.

Le operazioni vengono eseguite sulla rete Ethereum Sepolia.

---

# 🌐 Frontend Deploy

Il frontend dell'applicazione è pubblicato su Vercel:

```text
https://demetra-nft-platform.vercel.app
```

Il sito permette di:

- navigare nel Marketplace;
- visualizzare gli NFT presenti sulla blockchain;
- collegare MetaMask;
- accedere alla sezione Aste;
- visualizzare le aste attive;
- effettuare offerte;
- creare NFT;
- consultare le informazioni relative al proprio wallet.

---

# ⚙️ Miglioramenti implementati

Durante la revisione finale del progetto sono stati introdotti numerosi miglioramenti sia lato Smart Contract che Frontend.

## Smart Contract

- Correzione della gestione delle aste senza offerte.
- Aggiornamento compatibile con OpenZeppelin v5.
- Introduzione di `ReentrancyGuard`.
- Utilizzo di `call()` al posto di `transfer()`.
- Implementazione del pattern `withdraw()` per il recupero sicuro dei fondi.
- Miglioramento della gestione dei rimborsi dei partecipanti alle aste.
- Correzione della gestione dei rilanci dello stesso offerente.
- Introduzione di `pendingWithdrawals`.
- Possibilità di recuperare un NFT da un'asta scaduta senza offerte.
- Controllo più rigoroso dello stato delle aste.
- Maggiore sicurezza nella gestione dei pagamenti.

## Frontend

- Interfaccia completamente ridisegnata come Marketplace NFT navigabile.
- Visualizzazione automatica degli NFT creati.
- Visualizzazione degli NFT già disponibili nel Marketplace.
- Sezione dedicata alle aste.
- Visualizzazione delle aste attive direttamente dalla blockchain.
- Possibilità di effettuare offerte in ETH.
- Sezione dedicata alla creazione degli NFT.
- Area "Il mio wallet".
- Persistenza della connessione MetaMask dopo il refresh della pagina.
- Migliorata la tipizzazione TypeScript.
- Eliminato l'utilizzo non necessario del tipo `any`.
- Inseriti stati di caricamento durante il recupero dei dati.
- Migliorata la gestione dei dati provenienti dalla blockchain.
- Interfaccia più intuitiva e facilmente navigabile.
- Codice più leggibile e manutenibile.

---

# ✅ Verifiche finali

Prima della consegna del progetto sono state eseguite verifiche sul funzionamento degli Smart Contract e del frontend.

## Smart Contract

```bash
npx hardhat compile
```

Risultato:

- Compilazione completata con successo.
- Nessun errore Solidity.
- TypeChain aggiornato correttamente.

## Frontend

```bash
cd frontend
npm run build
```

Risultato:

- Build completata con successo.
- Frontend pronto per la produzione.
- Nessun errore bloccante.
- Eventuale warning relativo alla dimensione del bundle non compromette il funzionamento dell'applicazione.

## Test funzionali

Sono stati inoltre verificati:

- caricamento degli NFT dal contratto;
- visualizzazione degli NFT nel Marketplace;
- collegamento MetaMask;
- persistenza del wallet dopo il refresh;
- caricamento delle aste dalla blockchain;
- visualizzazione delle aste attive;
- campo per effettuare offerte in ETH;
- interazione tra frontend e Smart Contract sulla rete Sepolia;
- funzionamento del sito pubblico deployato su Vercel.

---

# 🎯 Obiettivo del progetto

L'obiettivo del progetto è dimostrare lo sviluppo completo di una piattaforma NFT decentralizzata utilizzando tecnologie Web3 moderne.

Il progetto integra:

- Smart Contract Solidity
- Blockchain Ethereum
- Standard ERC-721
- Marketplace decentralizzato
- Sistema di aste NFT
- React + TypeScript
- Ethers.js
- MetaMask
- Hardhat
- OpenZeppelin
- Interazione tra blockchain e frontend

---

# 💻 Competenze dimostrate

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
- Integrazione Blockchain/Frontend
- Deploy di applicazioni Web3
- Git e GitHub
- Vercel
- Debug e correzione di Smart Contract
- Ottimizzazione e manutenzione del codice

---

# 📂 Repository GitHub

Repository del progetto:

```text
https://github.com/rikygiordano-a11y/Demetra-NFT-Platform
```

---

# 🌍 Applicazione online

Demetra NFT Marketplace è disponibile online tramite Vercel:

```text
https://demetra-nft-platform.vercel.app
```

Per utilizzare le funzionalità blockchain è necessario:

1. Installare MetaMask.
2. Collegare il wallet.
3. Selezionare la rete Ethereum Sepolia.
4. Disporre di ETH Sepolia per effettuare le transazioni.

---

# ✅ Conclusioni

Demetra NFT Marketplace rappresenta un progetto completo di sviluppo Web3 che integra blockchain Ethereum, Smart Contract Solidity e frontend React in un'unica piattaforma decentralizzata.

Il progetto dimostra la capacità di:

- progettare Smart Contract sicuri;
- sviluppare un frontend React integrato con MetaMask;
- gestire NFT ERC-721;
- implementare un Marketplace decentralizzato;
- implementare e gestire aste NFT;
- applicare buone pratiche di sicurezza degli Smart Contract;
- utilizzare TypeScript con tipizzazione forte;
- integrare blockchain e frontend;
- effettuare il deploy di Smart Contract sulla rete Sepolia;
- pubblicare un'applicazione Web3 funzionante e navigabile.