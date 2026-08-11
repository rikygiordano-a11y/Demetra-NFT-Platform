# 🌱 Demetra NFT Marketplace

Demetra NFT Marketplace è una piattaforma Web3 sviluppata per la creazione, visualizzazione, compravendita e gestione di NFT sulla blockchain Ethereum.

Il progetto integra Smart Contract Solidity con un frontend sviluppato in React e TypeScript, permettendo agli utenti di interagire direttamente con la blockchain tramite MetaMask.

Il progetto è stato sviluppato e testato sulla rete Ethereum Sepolia Testnet.

---

## ✨ Funzionalità principali

La piattaforma permette di:

- Creare NFT ERC-721 tramite area amministratore.
- Visualizzare automaticamente gli NFT presenti nel Marketplace.
- Visualizzare proprietario e prezzo degli NFT.
- Acquistare NFT utilizzando ETH.
- Trasferire NFT ad altri wallet.
- Visualizzare gli NFT associati al proprio wallet.
- Creare e gestire aste NFT tramite area amministratore.
- Visualizzare le aste direttamente dalla blockchain.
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

Quando un NFT viene inserito in un'asta, viene rimosso dallo stato di vendita del Marketplace prima di essere trasferito al contratto delle aste.

---

# 🔨 Sistema di aste

La piattaforma integra uno Smart Contract dedicato alla gestione delle aste NFT.

Il frontend permette di creare e visualizzare le aste direttamente sulla blockchain.

La creazione di nuove aste è disponibile nell'area amministratore della sezione Aste.

Per creare una nuova asta è possibile specificare:

- Token ID dell'NFT.
- Prezzo minimo in ETH.
- Durata dell'asta in ore.

Durante la creazione dell'asta, il frontend:

1. verifica che il wallet collegato sia proprietario dell'NFT;
2. rimuove l'NFT dalla vendita nel Marketplace, se necessario;
3. autorizza lo Smart Contract `DemetraAuction` a gestire l'NFT;
4. crea l'asta sulla blockchain;
5. aggiorna automaticamente Marketplace e sezione Aste.

Per ogni asta vengono mostrati:

- NFT associato.
- Venditore.
- Prezzo minimo.
- Migliore offerta.
- Scadenza.
- Stato dell'asta.

Gli utenti possono inserire un'offerta in ETH direttamente dall'interfaccia tramite MetaMask.

Il sistema gestisce inoltre:

- rilanci;
- rimborsi;
- fondi ritirabili;
- riscatto dell'NFT da parte del vincitore;
- chiusura delle aste;
- recupero degli NFT nel caso di aste terminate senza offerte.

---

# 👛 Connessione MetaMask

Il frontend utilizza MetaMask per permettere agli utenti di collegare il proprio wallet Ethereum.

La connessione del wallet viene rilevata automaticamente e mantenuta anche dopo il refresh della pagina, migliorando l'esperienza utente.

Il frontend gestisce inoltre il cambio dell'account collegato tramite MetaMask.

Le operazioni che richiedono una transazione vengono confermate direttamente tramite MetaMask.

Le funzionalità amministrative, come la creazione degli NFT e delle aste, vengono mostrate esclusivamente quando è collegato il wallet amministratore.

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
- Utilizzo di `withdrawFunds()` per il recupero sicuro dei fondi.
- Controlli sulle autorizzazioni delle operazioni sensibili.
- Validazione dello stato delle aste e delle offerte.
- Controllo della proprietà degli NFT prima dei trasferimenti.
- Gestione sicura dei fondi tramite `pendingWithdrawals`.
- Gestione delle aste terminate senza offerte.
- Gestione dei rilanci effettuati dallo stesso offerente.
- Separazione tra aggiornamento dello stato e trasferimento dei fondi.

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
- mantenere la connessione del wallet dopo il refresh;
- accedere alla sezione Aste;
- visualizzare le aste presenti sulla blockchain;
- effettuare offerte in ETH;
- creare NFT tramite l'area amministratore;
- creare nuove aste tramite l'area amministratore;
- trasferire NFT;
- consultare gli NFT associati al proprio wallet;
- consultare lo storico degli acquisti;
- richiedere eventuali rimborsi;
- ritirare i fondi disponibili.

---

# ⚙️ Miglioramenti implementati

Durante la revisione finale del progetto sono stati introdotti numerosi miglioramenti sia lato Smart Contract che Frontend.

## Smart Contract

- Correzione della gestione delle aste senza offerte.
- Aggiornamento compatibile con OpenZeppelin v5.
- Introduzione di `ReentrancyGuard`.
- Utilizzo di `call()` al posto di `transfer()`.
- Implementazione del pattern pull-withdraw tramite `withdrawFunds()`.
- Miglioramento della gestione dei rimborsi dei partecipanti alle aste.
- Correzione della gestione dei rilanci dello stesso offerente.
- Introduzione di `pendingWithdrawals`.
- Possibilità di recuperare un NFT da un'asta scaduta senza offerte.
- Gestione del periodo disponibile al vincitore per riscattare l'NFT.
- Possibilità di chiudere un'asta scaduta quando il vincitore non riscatta l'NFT entro il periodo previsto.
- Controllo più rigoroso dello stato delle aste.
- Maggiore sicurezza nella gestione dei pagamenti.
- Utilizzo del pattern Checks-Effects-Interactions nelle operazioni sensibili.

## Frontend

- Interfaccia completamente ridisegnata come Marketplace NFT navigabile.
- Navigazione tra Marketplace, Aste, creazione NFT e wallet.
- Visualizzazione automatica degli NFT creati.
- Visualizzazione degli NFT già disponibili nel Marketplace.
- Sezione dedicata alle aste.
- Visualizzazione delle aste direttamente dalla blockchain.
- Possibilità di effettuare offerte in ETH.
- Area amministratore dedicata alla creazione degli NFT.
- Area amministratore dedicata alla creazione delle aste.
- Inserimento di Token ID, prezzo minimo e durata durante la creazione di un'asta.
- Verifica della proprietà dell'NFT prima della creazione dell'asta.
- Rimozione automatica dell'NFT dalla vendita prima del suo inserimento in asta.
- Approvazione dell'NFT allo Smart Contract `DemetraAuction` direttamente dal frontend.
- Aggiornamento automatico di NFT e aste dopo la creazione di una nuova asta.
- Area "Il mio wallet".
- Visualizzazione degli NFT posseduti dal wallet collegato.
- Funzione di trasferimento degli NFT.
- Visualizzazione dello storico degli acquisti.
- Persistenza della connessione MetaMask dopo il refresh della pagina.
- Gestione del cambio account MetaMask.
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

- caricamento automatico degli NFT dal contratto;
- visualizzazione degli NFT nel Marketplace;
- creazione di un NFT sulla rete Sepolia;
- visualizzazione dell'NFT appena creato nel Marketplace;
- collegamento MetaMask;
- persistenza del wallet dopo il refresh;
- caricamento automatico delle aste dalla blockchain;
- visualizzazione delle aste;
- creazione di una nuova asta direttamente dal frontend;
- verifica della proprietà dell'NFT prima della creazione dell'asta;
- approvazione dell'NFT al contratto delle aste;
- rimozione dell'NFT dal Marketplace prima dell'inserimento in asta;
- impostazione del prezzo minimo dell'asta;
- impostazione della durata dell'asta;
- visualizzazione della nuova asta dopo la conferma della transazione;
- campo per effettuare offerte in ETH;
- gestione del riscatto degli NFT;
- gestione dei rimborsi;
- gestione del ritiro dei fondi;
- interazione tra frontend e Smart Contract sulla rete Sepolia;
- funzionamento dell'applicazione in ambiente locale;
- funzionamento del sito pubblico deployato su Vercel.

---

# 🎯 Obiettivo del progetto

L'obiettivo del progetto è dimostrare lo sviluppo completo di una piattaforma NFT Web3 utilizzando tecnologie moderne.

Il progetto integra:

- Smart Contract Solidity
- Blockchain Ethereum
- Standard ERC-721
- Marketplace NFT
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

Demetra NFT Marketplace rappresenta un progetto completo di sviluppo Web3 che integra blockchain Ethereum, Smart Contract Solidity e frontend React in un'unica piattaforma.

Il progetto dimostra la capacità di:

- progettare Smart Contract sicuri;
- sviluppare un frontend React integrato con MetaMask;
- gestire NFT ERC-721;
- implementare un Marketplace NFT;
- implementare e gestire aste NFT;
- creare aste direttamente dal frontend;
- gestire offerte, rimborsi e riscatti degli NFT;
- applicare buone pratiche di sicurezza degli Smart Contract;
- utilizzare TypeScript con tipizzazione forte;
- integrare blockchain e frontend;
- effettuare il deploy di Smart Contract sulla rete Sepolia;
- pubblicare un'applicazione Web3 funzionante e navigabile.