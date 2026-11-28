// "Using it" pages. Every fact here has a row in docs/CLAIMS.md.
import type { DocPage } from "../pages";
import { Plate, UnderTheHood, CanCant, Steps } from "../Parts";

export const setUp: DocPage = {
  slug: "set-up-your-laptop-and-phone",
  section: "using",
  title: "Set up your laptop and phone",
  lead: "You need a laptop, a phone and a little test money. Setup builds your account one step at a time, and nothing moves until your phone says yes.",
  body: () => (
    <>
      <Plate title="Before you start">
        <p>Bulkhead runs on QoreChain testnet. Nothing here is real money. Both your laptop key and your phone need a little QOR to pay network fees. The QoreX browser wallet is the easiest way to send it, but any wallet that can send QOR on the testnet works.</p>
      </Plate>

      <Plate title="On the laptop">
        <Steps items={[
          { title: "Create your laptop key", body: <p>Choose a password of at least 10 characters. It encrypts your laptop key in this browser. Bulkhead never stores the password.</p> },
          { title: "Get gas for your laptop key", body: <p>Press "Send 1 QOR from QoreX", or send QOR to the qor1 address shown. The page checks every 5 seconds and moves on once the QOR arrives.</p> },
          { title: "Pair your phone", body: <p>Press "Show the pairing code" and scan it with your phone. Both screens show four words. If they match, press "Yes, they match". If they don't, press "No, they're different" and start again.</p> },
          { title: "Set your walls", body: <p>Answer "How much do you spend in a normal day?" and "How much do you want to keep in Savings?". Bulkhead suggests three walls from that. Change any of them, then press "Set these walls".</p> },
          { title: "Create your account", body: <p>Press "Send to my phone", then approve on the phone. The account is only shown as created once the chain has it.</p> },
          { title: "Fill it from QoreX", body: <p>Type an amount and press "Move fUSD from QoreX". You can skip this and fund it later from Receive.</p> },
        ]} />
      </Plate>

      <Plate title="On the phone">
        <Steps items={[
          { title: "Open Bulkhead at /#/phone", body: <p>Use the same site, with <span className="mono">/#/phone</span> on the end.</p> },
          { title: "Create your Safety key", body: <p>Pick a password of at least 10 characters. It encrypts the key on this phone only. Bulkhead never sees it, and it can't be recovered if you lose it.</p> },
          { title: "Give it a little QOR", body: <p>The phone shows "This phone's account needs a little QOR for gas" and a qor1 address. Send QOR there.</p> },
          { title: "Register this phone's keys", body: <p>Two one-time registrations on the chain, so your laptop can send this phone sealed requests.</p> },
          { title: "Scan the laptop's code, then approve", body: <p>Check the four words match. Later, when your laptop sends the account request, hold the button for one second to approve it.</p> },
        ]} />
      </Plate>

      <Plate title="Why pairing doesn't use a typed address" tone="dark">
        <p className="docs-rule">Scanning lets your laptop check, on the chain, that the phone is really yours.</p>
        <p>A typed or pasted address can be swapped by malware on the laptop, and nothing checks it belongs to your phone. The four words catch anyone who swapped the reply on the way, our own server included. Typing is still there under "Pair by typing the address instead", for when scanning isn't possible.</p>
      </Plate>

      <UnderTheHood>
        <ul>
          <li>Both keys are encrypted in the browser with AES-GCM under a key from PBKDF2-SHA256 at 600,000 iterations.</li>
          <li>The gas step waits for more than 0.3 QOR on the laptop key. The laptop key registers its own post-quantum key on chain the first time it acts.</li>
          <li>The pairing code holds a throwaway ML-KEM-1024 key and an X25519 key. The phone signs a QoreSeal card and seals it to the laptop. The laptop checks the card against the keys the chain holds for that phone. The code expires after 10 minutes and takes one reply only.</li>
          <li>The account is deployed by <span className="mono">BulkheadFactory</span> from a phone-signed <span className="mono">Init</span>, sent by our relayer. Setup uses a period of 60,800 blocks (about a day), a widening wait of 2,500 blocks (about an hour) and a phone-replacement wait of 182,000 blocks (about three days).</li>
          <li>If the server has a pilot key, the account starts with the pilot in its <span className="mono">Init</span>.</li>
        </ul>
      </UnderTheHood>
    </>
  ),
};

export const pay: DocPage = {
  slug: "pay-someone",
  section: "using",
  title: "Pay someone",
  lead: "Type an address and an amount. If it fits inside your walls, your laptop pays it. If it doesn't, your phone can.",
  body: () => (
    <>
      <Plate title="A normal payment">
        <Steps items={[
          { title: "Paste the payee address", body: <p>Pay shows it in groups of four, so you can check it against what you were sent. "First payment to this address." means you haven't paid it here before.</p> },
          { title: "Type the amount", body: <p>Up to 2 decimals, like 5 or 5.25. Pay always spends from Everyday. Savings is not used.</p> },
          { title: "Read the check", body: <p>"Inside your walls" means Everyday covers it. Press "Pay".</p> },
          { title: "Get the receipt", body: <p>You see the amount, the payee and a link to the transaction on the explorer.</p> },
        ]} />
      </Plate>

      <Plate title={'When it says "Needs your phone"'} tone="dark">
        <p className="docs-rule">Pay never sends a payment that would break a wall. It sends it to your phone instead.</p>
        <p>The check tells you why, in one line. The payment may be over your per-payment limit, more than can leave today, or into your Savings floor. Or the account may be sealed. Press "Ask my phone". Your phone shows the exact amount and payee, and if you approve, the money moves at once. Pay then shows "Your phone approved this payment. The chain accepted it."</p>
      </Plate>

      <Plate title="What your laptop does when you press Pay">
        <CanCant
          can={[
            "Check your walls on the chain right before sending.",
            "Open a short window that can only call your own account.",
            "Pay inside the walls without your phone.",
          ]}
          cant={[
            "Pay over the walls, even if you try. The button isn't there.",
            "Pay from Savings.",
            "Talk to any other contract or token through that window.",
          ]}
        />
      </Plate>

      <UnderTheHood>
        <ul>
          <li>The check in <span className="mono">checkPayment</span> runs in the order the chain enforces: sealed, paused, floor, per payment, then the live blast radius.</li>
          <li>A laptop payment is <span className="mono">spend</span> on your account. It runs in an EVM window scoped to the account only: 300 blocks, 3 transactions, 0.6 QOR at most, never a token. Gas is the estimate plus 20%.</li>
          <li>After sending, the app reads the account again. If it sealed, you see "The payment broke a wall and the account sealed itself. Nothing was sent."</li>
          <li>"Ask my phone" sends a <span className="mono">Spend</span> request sealed to the phone. The phone signs <span className="mono">spendWithApproval</span> with ML-DSA-87 and the relayer sends it. There is no wait for a phone-approved payment.</li>
        </ul>
      </UnderTheHood>
    </>
  ),
};

export const pilot: DocPage = {
  slug: "let-the-pilot-run-your-day",
  section: "using",
  title: "Let the pilot run your day",
  lead: "The pilot keeps your wall low while you sleep and opens it when your day starts, so a thief at night gets very little.",
  body: () => (
    <>
      <Plate title="Set your hours">
        <p>On the Pilot screen, under "Your hours and walls", choose "Quiet from" and "Quiet until". Then set four numbers: "Night: per payment", "Night: per day", "Daytime: per payment" and "Daytime: per day". Press "Save".</p>
        <p>The night wall can't be higher than the daytime wall. The daytime wall can't be above the walls your phone signed. The screen shows that ceiling under the form.</p>
        <p>If you haven't saved anything yet, the pilot suggests quiet hours from 00:00 to 07:00 and a night wall well below your ceiling.</p>
      </Plate>

      <Plate title="Stricter saves at once, looser needs your phone" tone="dark">
        <p className="docs-rule">A thief with your laptop can't move your quiet hours away.</p>
        <p>Longer quiet hours or lower walls save straight away, and the pilot moves your wall to match. Shorter quiet hours, higher walls or a new time zone go to your phone: "Sent to your phone. Approve it there to loosen your schedule."</p>
      </Plate>

      <Plate title="Need more right now?">
        <p>Type what you need in plain words, like "About 12 until 18:00, I'm going shopping", and press "Ask the pilot". The AI only reads two things: the amount and the time. Plain code then decides.</p>
        <CanCant
          can={[
            "Open your wall up to the ceiling your phone signed.",
            "Keep it open until the time you asked, or the start of your quiet hours, whichever comes first.",
            "Tell you how it read your words, like \"Read as 12 fUSD until 18:00\".",
          ]}
          cant={[
            "Open anything during your quiet hours. A stolen laptop could be the one asking, so it tells you to use your phone.",
            "Go above what your phone signed for a day.",
            "Open anything after the tripwire has closed your wall.",
          ]}
        />
      </Plate>

      <Plate title="It closes by itself">
        <p>When the pilot opens your wall, it also sets when the opening ends. The chain closes it at that point on its own, even if our server is down. Every change shows under "What the pilot did", with its reason and a link to the transaction.</p>
      </Plate>

      <Plate title="The tripwire" tone="alarm">
        <p>If the pilot sees a held payment, a laptop payment in your quiet hours, or 3 laptop payments within 10 minutes, it closes every wall to zero. The Pilot screen then shows "Tripwire" and one button: "Ask my phone to reopen it". Only your phone can.</p>
      </Plate>

      <UnderTheHood>
        <ul>
          <li>Levels come from <span className="mono">plan</span> and <span className="mono">planRequest</span> in <span className="mono">app/server/pilot.ts</span>. The model (Claude Haiku through SERV) fills only <span className="mono">amount</span> and <span className="mono">untilLocal</span>.</li>
          <li>The pilot sends <span className="mono">setLive</span> from its own key. The account reverts <span className="mono">AbovePolicy</span> above the phone-signed policy and <span className="mono">TooFarAhead</span> for a raise longer than one period. <span className="mono">effectiveCaps</span> drops back to the resting walls once the end block passes.</li>
          <li>A looser schedule is signed by the phone with ML-DSA-87. The server checks it against the phone's on-chain key with the <span className="mono">pqcKeyStatus</span> and <span className="mono">pqcVerify</span> precompiles before the pilot follows it.</li>
          <li>The pilot runs every 5 minutes from GitHub Actions and whenever you open the Pilot screen. GitHub can run late, so a change can lag by some minutes.</li>
        </ul>
      </UnderTheHood>
    </>
  ),
};

export const bills: DocPage = {
  slug: "let-the-agent-pay-your-bills",
  section: "using",
  title: "Let the agent pay your bills",
  lead: "The bill agent pays the same people every month from its own small account. It can't touch your Bulkhead account, and the chain caps it at 10 a payment and 25 a day.",
  body: () => (
    <>
      <Plate title="How a bill gets paid">
        <Steps items={[
          { title: "Add a bill", body: <p>Under "Add a bill", give it a name, a payee address, an amount and a day of the month from the 1st to the 28th. You can have up to 20.</p> },
          { title: "Approve the payee on your phone", body: <p>Press "Approve on my phone". Your phone makes the first payment itself, from your Bulkhead account. That payment, read back from the chain, is the only thing that lets the agent pay this payee.</p> },
          { title: "The agent pays it every month", body: <p>On the due day, from its own account. It runs by itself once a day. "Pay due bills now" runs it straight away.</p> },
        ]} />
      </Plate>

      <Plate title="The AI reads, code decides" tone="dark">
        <p className="docs-rule">The model never chooses whether to pay.</p>
        <p>Got an invoice instead? Paste it, and press "Hand it to the agent". The model only reads the payee, the amount and the token. Code pays an approved payee inside the caps. Anyone else, or anything over the caps, goes to your phone. An address the model can't read cleanly is rejected. Instructions hidden in the invoice are ignored.</p>
      </Plate>

      <Plate title="What the agent can and can't do">
        <CanCant
          can={[
            "Pay payees your phone approved, in fUSD, from its own account.",
            "Pay at most 10 per payment and 25 a day. The chain enforces those caps.",
            "Send anything else to your phone as a sealed request.",
          ]}
          cant={[
            "Spend from your Bulkhead account.",
            "Pay a payee your phone hasn't paid first.",
            "Pay in any other token, or call anything but a fUSD transfer.",
            "Pay anything once its key has run out.",
          ]}
        />
      </Plate>

      <Plate title="Keeping it running">
        <p>The agent only pays from what's in its own account, shown as "Agent account". "Top up the agent with 10.00 from my phone" sends it more, and your phone has to approve that.</p>
        <p>The agent's key is linked for about an hour at a time. "The agent's key" shows how long is left. When it runs out, the agent can't pay anything until you press "Renew the agent's key".</p>
        <p>Every payment, refusal and approval shows under "What the agent did", with its reason.</p>
      </Plate>

      <UnderTheHood>
        <ul>
          <li><span className="mono">decide()</span> in <span className="mono">app/server/policy.ts</span> returns <span className="mono">pay</span>, <span className="mono">ask-phone</span> or <span className="mono">reject</span>. A bill is paid at most once a month, and an invoice once.</li>
          <li>A payee counts as approved only after the server reads a <span className="mono">Spent</span> event with <span className="mono">withApproval</span> true, from your account to that payee, in the transaction you name.</li>
          <li>The agent account has its own chain spending rule: fUSD only, 10 per payment, 25 per day, only <span className="mono">fUSD.transfer</span>. Its ed25519 key is linked for 3,600 seconds per renewal.</li>
          <li>Changes to your bill list are signed by your laptop key and used once. The daily run is a Vercel cron at 10:17 UTC.</li>
        </ul>
      </UnderTheHood>
    </>
  ),
};

export const phone: DocPage = {
  slug: "your-phones-job",
  section: "using",
  title: "Your phone's job",
  lead: "Your phone is the only thing that can make a wall bigger. Its whole job is to say yes or no to what your laptop asks.",
  body: () => (
    <>
      <Plate title="What a request looks like">
        <p>When your laptop asks for something, it shows up on the phone. The phone opens it and checks it against the chain before it shows you anything. You see:</p>
        <ul>
          <li>a title, like "Send 12.00 fUSD" or "Change Everyday's walls",</li>
          <li>"Now" and "After", side by side,</li>
          <li>"Asked by": your laptop, or your bill agent,</li>
          <li>"Expires", with a countdown,</li>
          <li>"Checked:" and one line saying exactly what the call does, and nothing else.</li>
        </ul>
        <p>Every number comes from the chain, not from the laptop's words. If the request doesn't match, you see "This request doesn't match what your laptop asked for. Don't approve it."</p>
      </Plate>

      <Plate title="Yes or no" tone="dark">
        <p className="docs-rule">Hold for one second to approve. Press "I didn't ask for this" to refuse.</p>
        <p>Approving signs with your phone's post-quantum key. You can also press Enter and confirm in a sheet. Refusing does more than say no: it also seals your account from the phone, because a request you didn't ask for means your laptop may not be yours any more.</p>
      </Plate>

      <Plate title="What only your phone can do">
        <CanCant
          can={[
            "Widen a wall. It takes effect about an hour after you approve.",
            "Approve one payment over the walls, at once.",
            "Add the pilot, loosen its schedule, or reopen a wall the tripwire closed.",
            "Seal the account, when you refuse a request.",
            "Stop someone replacing it: \"Stop it, this phone stays\".",
          ]}
          cant={[
            "Spend inside the walls. That's the laptop's job.",
            "Approve a request after it expires. Ask again from the laptop.",
            "Be recovered if you forget its password.",
          ]}
        />
      </Plate>

      <Plate title="When nothing is waiting">
        <p>The phone shows your hull in miniature and "Nothing to approve." Under "Changes waiting" it lists widenings that are still counting down. Once one is ready, "Finish it" sends it, and our relayer pays the fee.</p>
      </Plate>

      <UnderTheHood>
        <ul>
          <li>The Safety key is ML-DSA-87. It is encrypted on the phone with AES-GCM under PBKDF2-SHA256, 600,000 iterations.</li>
          <li>Requests are sealed with QoreSeal ML-KEM to the phone's on-chain key. The phone rebuilds the exact call from the request's structured intent with <span className="mono">describe()</span> and reads the current values itself.</li>
          <li>The phone's account only needs QOR for its two key registrations. Approvals go through our relayer, which pays the gas.</li>
          <li>A refusal is signed by the phone and checked by the server against the phone's on-chain key. The seal is <span className="mono">sealWithApproval</span>.</li>
          <li>Requests last 10 minutes in the queue.</li>
        </ul>
      </UnderTheHood>
    </>
  ),
};
