# Docs claims ledger

Every factual claim in the in-app docs (`app/src/docs/pages.tsx`, served at `/#/docs`) has a row here. A claim without a source does not go in the docs. If the code and this file disagree, the code wins and this file is fixed.

Checked 28 November 2026.

## What is Bulkhead?

| Claim | Source |
| :--- | :--- |
| Everyday has a limit per payment and per day | `contracts/contracts/BulkheadAccount.sol` (`Policy.perTxCap`, `periodCap`), `spend` |
| The laptop can never spend Savings below the amount you keep | `BulkheadAccount.sol` (`Policy.floor`, checked in `spend`) |
| The bill agent has its own account, 10 a payment and 25 a day, approved payees only | `app/server/agentKey.ts` (`RULE`, `spendingRule`), `app/server/policy.ts` |
| The Hull screen shows "the most anyone could take right now" | `app/src/screens/Hull.tsx`, `blastRadius()` in `BulkheadAccount.sol` |
| The laptop can only make walls smaller | `tightenPolicy` and `setLive` revert `NotTighter` (`BulkheadAccount.sol` lines 367, 407) |
| Only the phone makes walls bigger | `queueLoosen` / `executeLoosen` need a phone ML-DSA-87 signature (`BulkheadAccount.sol`), contract tests in `contracts/test` |
| The pilot never opens above what the phone signed | `setLive` reverts `AbovePolicy`; `validate` in `app/server/pilot.ts` |
| Live run: 0.25 at night, 2.50 in the daytime | Round 30, pilot tx `F7C8655D38DA4CB29F107CBDE9B071863AACF0CAF972074BB0F0B462999657FA`; demo account settings via `/api/pilot` (night 0.25, day 2.50) |
| The AI only reads the amount and the time; code decides | `planRequest` in `app/server/pilot.ts`, `app/functions/pilot.ts` |
| Nobody can change an account's rules after it's made | No admin, no proxy in `BulkheadAccount.sol` / `BulkheadFactory.sol` |
| Phone signatures are checked with `pqcVerify` and `pqcKeyStatus` | `contracts/contracts/lib/QorePrecompiles.sol` |
| The laptop acts through a short EVM window scoped to the account | `openScopedWindow` in `app/src/chain/wallet.ts` |
| The bill agent's limits are a chain spending rule | `app/server/agentKey.ts` (`spendingRule`) |

## Someone has my laptop

| Claim | Source |
| :--- | :--- |
| A payment over the live wall but inside the policy is held, nothing moves | `emit HeldByPilot` in `BulkheadAccount.sol` line 241; round 30 tx `34A669A4B970159795F06247C0E70BFA2C6F461434B8FEBEFBFCDF802FE58EF3` |
| A payment over the phone-signed walls seals the account in the same transaction | Tripwire seal in `spend`; round 22 tx `0x687fb72d…878b` (README proof table) |
| Tripwire triggers: a held payment, a laptop payment in quiet hours, 3 laptop payments within 10 minutes | `tripwire`, `BURST_COUNT = 3`, `BURST_MS` in `app/server/pilot.ts` |
| The tripwire closes every wall to zero; only a phone signature reopens it | `CLOSED` in `app/server/pilot.ts`; `approve-reopen` in `app/functions/pilot.ts` |
| Live: held just before midnight in quiet hours, tripwire about a minute later | Round 30 block times: held 14:48:26 UTC, tripwire 14:49:22 UTC, 56 seconds apart; tripwire tx `BF333A249921DFDDEDC9CE63D4DDB2079531F8A6A1C61E1974727EE8636B6AE7` |
| The tripwire runs every 5 minutes and when the app is opened | `.github/workflows/pilot-tick.yml` (`*/5 * * * *`); `tickPilot` in `app/src/screens/Pilot.tsx` |
| "I didn't ask for this" refuses and seals from the phone | `app/src/screens/Phone.tsx` (refuse, then `Seal`) |
| "Send everything to my recovery account" sends Everyday and Savings there | Break-glass sheet in `app/src/screens/Phone.tsx` |
| A recovery account must be set first, and must be another Bulkhead account | `NoRecovery`, `RecoveryNotAccount` in `BulkheadAccount.sol` line 476 |
| Unsealing is a phone-approved change that takes effect about an hour later | `Unseal` intent in `app/src/chain/requests.ts`; `LOOSEN_DELAY = "2500"` blocks at about 1.42 s in `app/src/screens/Setup.tsx` |
| Held and sealed payments return transaction code 0 | Round 22 and round 30 receipts; README "Common errors" |

## How do the walls work?

| Claim | Source |
| :--- | :--- |
| Setup asks how much you spend in a day and how much to keep, and suggests three editable walls | `app/src/screens/Setup.tsx` (`onSpend`, `onSavings`, "Suggested walls") |
| Per payment is suggested at half the day, the day at your answer, the floor at what you keep | `onSpend` (`day / 2n`), `onSavings` in `Setup.tsx` |
| The day wall refills as the day goes on | README "What Bulkhead does" (refilling period cap); `spend` in `BulkheadAccount.sol` |
| Hull label "If your laptop were stolen now, the most it could take" | `app/src/screens/Hull.tsx` |
| That number is the smallest of the per-payment wall, today's allowance left and the balance above the floor | `blastRadius()` in `BulkheadAccount.sol`; README attack table |
| "Tighten now" when every change is tighter, "Send to my phone" when any is wider | `app/src/screens/Walls.tsx` (`direction`, `wider`) |
| A widening takes effect about an hour after the phone approves; any tighten cancels it | `Walls.tsx` copy; `LOOSEN_DELAY = "2500"` in `Setup.tsx`; `CancelledByTighten` in `BulkheadAccount.sol` |
| Waiting widenings show under "Changes waiting" | `app/src/ui/Pending.tsx` |
| A phone-approved payment over the walls moves at once | `Spend` intent, `delayed: false`, `spendWithApproval` in `app/src/chain/requests.ts` |
| "Seal everything" stops every payment until the phone opens it | `Walls.tsx`, `actions.seal` |
| Over the phone-signed walls seals, over the pilot's wall is held | `spend` (`Tripped`, `Sealed`, `HeldByPilot`) in `BulkheadAccount.sol` |
| Pay replaces "Pay" with "Ask my phone" when a payment wouldn't fit | `app/src/screens/Pay.tsx` (`checkPayment`) |
| The pilot's wall sits under the phone-signed ceiling; the laptop can only push it down | `setLive` (`AbovePolicy`, `NotTighter`) in `BulkheadAccount.sol` |
| The app leaves the payee list off | `payees: []` in `createAccount`, `Setup.tsx` |
| A day is 60,800 blocks, blocks about 1.42 s | `PERIOD_BLOCKS` and comment in `Setup.tsx` |

## Set up your laptop and phone

| Claim | Source |
| :--- | :--- |
| Testnet only, laptop key and phone both need QOR, QoreX or any wallet works | README "Try it"; `Setup.tsx` gas step; `Phone.tsx` ready plate |
| Laptop password at least 10 characters, never stored | `createEverydayKey` in `app/src/chain/wallet.ts`; `Setup.tsx` copy |
| "Send 1 QOR from QoreX", checks every 5 seconds, moves on above 0.3 QOR | `fundGas`, `POLL_MS`, `MIN_GAS_UQOR` in `Setup.tsx` |
| "Show the pairing code", four words, "Yes, they match", "No, they're different" | `app/src/ui/Handshake.tsx` |
| Step labels "Set these walls", "Send to my phone", "Move fUSD from QoreX", skip and fund later | `Setup.tsx` |
| The account shows as created only once the chain has code at its address | `createAccount` (`getCode` loop) in `Setup.tsx` |
| Phone: "Create your Safety key", 10-character password, can't be recovered | `CreateKey` in `app/src/screens/Phone.tsx` |
| Phone: "This phone's account needs a little QOR for gas", "Register this phone's keys", two registrations | `Phone.tsx` ready plate; `registerPhoneKeys` in `app/src/chain/device.ts` |
| Approve by holding one second | `startHold` in `Phone.tsx` |
| A typed address can be swapped by malware; "Pair by typing the address instead" | `Setup.tsx` fallback copy |
| Four words catch a swapped reply, our server included | README "Post-quantum, end to end" |
| AES-GCM, PBKDF2-SHA256, 600,000 iterations | `keyFrom` in `wallet.ts`; `device.ts`; THREAT_MODEL assets |
| The laptop registers its own post-quantum key the first time it acts | `ensurePqcRegistered` in `wallet.ts` |
| Pairing code: ML-KEM-1024 and X25519, 10 minutes, one reply | README; `PAIR_TTL_MS` in `app/server/pair.ts`; server test "takes one sealed reply, then refuses a second" |
| Delays 60,800 / 2,500 / 182,000 blocks | `PERIOD_BLOCKS`, `LOOSEN_DELAY`, `SAFETY_DELAY` in `Setup.tsx` |
| The account starts with the pilot if the server has one | `fetchPilot`, `init.pilot` in `Setup.tsx` |

## Pay someone

| Claim | Source |
| :--- | :--- |
| Address grouped in fours; "First payment to this address." | `groupAddress`, `Pay.tsx` |
| Up to 2 decimals; pays from Everyday; "Savings is not used." | `parseFusd`, `Pay.tsx` |
| "Inside your walls", "Pay", receipt with explorer link | `Pay.tsx` |
| "Needs your phone" with one reason line: per payment, today, floor, sealed | `checkPayment` in `Pay.tsx` |
| "Ask my phone"; "Your phone approved this payment. The chain accepted it." | `Pay.tsx`; `app/src/ui/PhoneStatus.tsx` |
| The check runs in the chain's order | `checkPayment` comment and order in `Pay.tsx` |
| Window: account only, 300 blocks, 3 transactions, 0.6 QOR, never a token; gas estimate plus 20% | `openScopedWindow` in `wallet.ts`; `write` in `app/src/chain/actions.ts` |
| "The payment broke a wall and the account sealed itself. Nothing was sent." | `actions.pay` |
| Phone payment is `spendWithApproval`, sent by the relayer, no wait | `signIntent` in `requests.ts`; `ACCOUNT_CALLS` in `app/server/relayer.ts` |

## Let the pilot run your day

| Claim | Source |
| :--- | :--- |
| Labels "Your hours and walls", "Quiet from", "Quiet until", the four wall fields, "Save" | `Schedule` in `app/src/screens/Pilot.tsx` |
| Night wall can't be higher than daytime; daytime can't pass the phone-signed ceiling | `validate` in `app/server/pilot.ts` |
| Suggested quiet hours 00:00 to 07:00, night wall below the ceiling | `DEFAULTS` in `app/server/pilot.ts`; GET in `app/functions/pilot.ts` |
| Stricter saves at once; shorter hours, higher walls or a new time zone go to the phone | `isTightening` in `app/server/pilot.ts`; `Pilot.tsx` copy and `needsPhone` message |
| "Need more right now?", "Ask the pilot"; the model reads only amount and time | `AskForMore` in `Pilot.tsx`; `readRequest` in `app/functions/pilot.ts` |
| Opens up to the ceiling, until the earlier of your time and quiet hours | `planRequest` in `app/server/pilot.ts` |
| "Read as … until …" | `AskForMore` in `Pilot.tsx` |
| Refuses in quiet hours, above a day's ceiling, and after a trip | `planRequest`; `request` branch in `app/functions/pilot.ts` |
| An opening closes by itself on chain | `effectiveCaps` in `BulkheadAccount.sol`; `Pilot.tsx` copy |
| "What the pilot did" log with reason and transaction | `Pilot.tsx` |
| Tripwire triggers, "Tripwire", "Ask my phone to reopen it" | `tripwire` in `app/server/pilot.ts`; `Tripped` in `Pilot.tsx` |
| Model is Claude Haiku through SERV | `readRequest` (`claude-haiku-5-5`, openserv) in `app/functions/pilot.ts` |
| `setLive`, `AbovePolicy`, `TooFarAhead` | `BulkheadAccount.sol`; README "What users control" |
| Looser schedule checked against the phone's on-chain key | `approveSettings` in `app/functions/pilot.ts`; `app/server/phoneSig.ts` |
| Runs every 5 minutes and when the Pilot screen opens; can lag | `.github/workflows/pilot-tick.yml`; `tickPilot` in `Pilot.tsx`; README "Honest limits" |

## Let the agent pay your bills

| Claim | Source |
| :--- | :--- |
| "Add a bill": name, payee, amount, day 1 to 28; up to 20 bills | `AddBill` in `app/src/screens/Agent.tsx`; `addBill` in `app/server/bills.ts` |
| "Approve on my phone": the phone's first payment, read from chain, approves the payee | `BillRow` in `Agent.tsx`; `approvalFromReceipt` in `app/server/bills.ts`; `approve` in `app/functions/bills.ts` |
| Paid on the due day from the agent's own account; runs once a day; "Pay due bills now" | `dueBills`, `payDue` in `app/functions/bills.ts`; `Agent.tsx` |
| Invoice: "Got an invoice instead? Paste it", "Hand it to the agent"; the model reads payee, amount, token | `PasteInvoice` in `Agent.tsx`; `extract` in `app/server/agent.ts` |
| Approved payee inside the caps is paid, others go to the phone, a bad address is rejected | `decide()` in `app/server/policy.ts`; `readInvoices` in `app/functions/bills.ts` |
| fUSD only, 10 per payment, 25 a day, only `fUSD.transfer`, enforced by the chain | `RULE` in `app/server/agentKey.ts`; `PER_PAYMENT`, `PER_DAY` in `app/functions/bills.ts`; DEPLOYMENTS agent compartment |
| The agent can't spend from the Bulkhead account | README attack table (`NotEveryday`) |
| "Agent account", "Top up the agent with 10.00 from my phone" | `Agent.tsx` |
| Key linked about an hour; "The agent's key", "Renew the agent's key" | `SESSION_SECONDS = 3600` in `app/server/agentKey.ts`; `AgentKeyPlate` in `Agent.tsx` |
| "What the agent did" | `Agent.tsx` |
| A bill once a month, an invoice once | `handledKeys`, `billKey` in `app/server/bills.ts` |
| Bill changes are laptop-signed and single-use | `app/functions/bills.ts` (`verifyMessage`, `firstUse`) |
| Daily run at 10:17 UTC | `crons` in `app/scripts/vercel-output.mjs` |

## Your phone's job

| Claim | Source |
| :--- | :--- |
| The phone opens and checks a request before showing it; "Now", "After", "Asked by", "Expires", "Checked:" | `Incoming` in `Phone.tsx`; `describe()` in `requests.ts` |
| Numbers come from the chain, not the laptop's words | `describe()` comment and reads in `requests.ts` |
| "This request doesn't match what your laptop asked for. Don't approve it." | `Phone.tsx` |
| Hold one second, or Enter and a sheet | `startHold`, `keyboardOpen` in `Phone.tsx` |
| "I didn't ask for this" refuses and seals | `refuse` in `Phone.tsx` |
| Phone-only actions: widen, payment over walls, add pilot, loosen schedule, reopen, seal on refuse, stop a replacement | `Intent` kinds in `requests.ts`; `PhoneChangeAlert` ("Stop it, this phone stays") in `Phone.tsx` |
| Can't approve after expiry | `canApprove` in `Phone.tsx` |
| "Nothing to approve.", "Changes waiting", "Finish it", relayer pays | `AtRest`, `PendingPlate` in `Phone.tsx`; `finishPending` in `app/src/chain/pending.ts` |
| Phone needs QOR only for its two key registrations; approvals go through the relayer | `registerPhoneKeys` in `device.ts`; `approveQueued` in `requests.ts` |
| A refusal is phone-signed and checked by the server | `refuseQueued` in `requests.ts`; `settle` in `app/server/queue.ts` |
| Requests last 10 minutes | `TTL_MS` in `app/server/queue.ts` |

## Something isn't working

| Claim | Source |
| :--- | :--- |
| "Unlock your laptop key first." after a reload; the "Unlock your laptop key" box | `current()` in `wallet.ts`; `app/src/ui/Unlock.tsx` |
| "Needs your phone" reasons | `checkPayment` in `Pay.tsx` |
| "Pair your phone first. Widening a wall needs it."; pairing is saved in the browser | `requestWiden` in `actions.ts`; `savePairing` in `device.ts` |
| "This change was already used. Try again." | `REPLAYED` in `app/server/replay.ts`, used in `app/functions/pilot.ts` and `app/functions/bills.ts` |
| "This change is too old. Try again.", 5 minutes | `app/functions/pilot.ts`, `app/functions/bills.ts` |
| Request expiry messages, 10 minutes | `Setup.tsx`; `PhoneStatus.tsx`; `app/src/chain/bills.ts`; `TTL_MS` |
| "The pilot said no. See why above." | `AskForMore` in `Pilot.tsx` |
| "We can't reach QoreChain right now. Your walls hold on chain without us." | `Walls.tsx`, `Phone.tsx`; Pay pauses payments (`Pay.tsx`) |
| "This phone's account needs a little QOR for gas" | `Phone.tsx`; `device.ts` |
| "Expired. Ask again from your laptop." | `Phone.tsx` |
| "The chain refused it. Nothing changed." / "Not approved. The chain would refuse this: …" | `phoneAct`, `approveQueued` in `requests.ts`; `Refused` in `relayer.ts`; `Phone.tsx` |
| The relayer simulates first, a refused call costs nothing, 422 | `relay` in `relayer.ts`; `app/functions/relay.ts` |
| Explorer opens on mainnet; choose Testnet | README "Proof on testnet" |
| Contract error meanings | README "Common errors"; errors in `BulkheadAccount.sol` |
| `/api/tx` finds the native hash | `app/functions/tx.ts` |

## Why you can trust it

| Claim | Source |
| :--- | :--- |
| What the chain enforces and what the server does | THREAT_MODEL "Trust boundaries"; README "Architecture" |
| The server can delay or refuse but not spend | README attack table, "Server or relayer compromised"; `relayer.ts` allowlist |
| The server can't fake an approval since PR #19 | Commit `587097c` (PR #19); `settle` in `app/server/queue.ts` |
| The server can't read requests; the queue takes only sealed envelopes | README "Post-quantum, end to end"; server test "refuses anything that isn't a QoreSeal envelope" |
| Keys: laptop and phone in their browsers, pilot, relayer and agent on the server | THREAT_MODEL assets; `wallet.ts`, `device.ts` |
| Post-quantum: phone ML-DSA-87, requests ML-KEM, pairing ML-KEM-1024 with X25519, laptop window hybrid-signed | README "Post-quantum, end to end"; `openScopedWindow` (`signMode: "hybrid"`) in `wallet.ts` |
| Laptop spends, pilot and bill agent use classical keys | `privateKeyToAccount` in `actions.ts`; `AGENT_KEY_HEX` ed25519 in `agentKey.ts`; README quantum row |
| Web app served from our server; no audit | README "Honest limits"; THREAT_MODEL residual risks |
| No admin, no proxy, no `ecrecover` | README "What users control" |

## See it on chain

| Claim | Source |
| :--- | :--- |
| Round 30 account created | `1C97E57F64420B3DF39C6A1CD08EF01782E33FEC65A26F6757137B04F0732ECF` (README proof table) |
| Round 30 wall to 0.25 | `F7C8655D38DA4CB29F107CBDE9B071863AACF0CAF972074BB0F0B462999657FA` |
| Round 30 held 5.00 | `34A669A4B970159795F06247C0E70BFA2C6F461434B8FEBEFBFCDF802FE58EF3` |
| Round 30 tripwire, 56 seconds later | `BF333A249921DFDDEDC9CE63D4DDB2079531F8A6A1C61E1974727EE8636B6AE7`; block times in the "Someone has my laptop" rows above |
| Round 30 phone reopen, back to 0.25 | `8635349518ACCEEE85703B4078276A0CEF9BB5A766BF5AA8CF0960DCBF876221` |
| The reopen signature is checked off chain by the server | `approveReopen` in `app/functions/pilot.ts`; `phoneSignedReopen` in `app/server/phoneSig.ts` |
| Round 30 account | README deployments, video account `0x29dd179f…D682` |
| Round 22 seal | `52E66F3E23B4A78F7BA5226ABD93687A565E19F256F4DB29E34A92666EF6889C`, EVM `0x687fb72d…878b`; DEPLOYMENTS round 22 |
| Round 22 account predates the pilot | README deployments (agent compartment demo, rounds 21 and 22); pilot added in v3, round 25 |
| Round 26b "about 4 until 14:00" | `5C1330D560838261BDE608FC75E47880E58C5B049BA784516C7EA0AC2C79FAC7`, EVM `0x72cf2e47…04d2`; DEPLOYMENTS round 26b |
| Code clamps whatever the model reads | `planRequest` in `app/server/pilot.ts` |

## What it doesn't do yet

| Claim | Source |
| :--- | :--- |
| Testnet only | README "Honest limits" |
| "Set my recovery account" doesn't send anything; new accounts have no recovery | `Settings.tsx` (button throws); `recovery: NATIVE` in `createAccount`, `Setup.tsx`; `NoRecovery` |
| No screen asks to unseal or set a recovery account | No sender of `Unseal` or `SetRecovery` intents in `app/src/screens` or `app/src/ui` |
| No pause or revoke for the bill agent; its key runs out after about an hour | No such control in `Agent.tsx`; `SESSION_SECONDS` in `agentKey.ts` |
| One shared agent account and cap | README "Honest limits" |
| No morning note | Not in `app/src` |
| Lost phone: contract path exists, "Lost your phone?" in Account starts it, proven only on an older test account | `PhoneSection` in `Settings.tsx`; `proposeNewPhone` in `actions.ts`; DEPLOYMENTS round 23 (v2) |
| No watcher service | THREAT_MODEL residual risks (sentinels) |
| One pilot server; 5-minute schedule; bills at 10:17 UTC; daytime asks need only the laptop; web app served by us; v3 accounts wait to add the pilot; reads through our gateway | README "Honest limits" |
| No independent audit | THREAT_MODEL residual risks |
| `removePilot` exists, no app button | `removePilot` in the ABI; no caller in `app/src` |
