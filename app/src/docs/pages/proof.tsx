// "Proof" pages. Every fact here has a row in docs/CLAIMS.md.
import type { DocPage } from "../pages";
import { Plate, UnderTheHood, CanCant, Compartments, Rows, Tx } from "../Parts";

export const trust: DocPage = {
  slug: "why-you-can-trust-it",
  section: "proof",
  title: "Why you can trust it",
  lead: "The rules that guard your money live on the chain, not on our server. Our server helps things happen on time, but it can't spend your money.",
  body: () => (
    <>
      <Plate title="Who enforces what">
        <Compartments items={[
          { name: "The chain", holds: "Your walls, your Savings floor, the seal, the phone's signature check, the pilot's ceiling and the bill agent's caps.", wall: "Nobody can change these after the account is made." },
          { name: "Our server", holds: "The pilot's timing and tripwire, the request queue, the relayer that pays phone fees, pairing, and the bill list.", wall: "Can delay or refuse. Can't spend." },
          { name: "Your devices", holds: "Your laptop key and your phone's Safety key, each encrypted under your password.", wall: "Never sent to us." },
        ]} />
      </Plate>

      <Plate title="What our server can't do" tone="dark">
        <p className="docs-rule">If our server were taken over tomorrow, it still couldn't move your money.</p>
        <CanCant
          can={[
            "Refuse to pass on a request, or go down. Your walls then stay where they are.",
            "Close your wall through the pilot, or open it up to what your phone signed.",
          ]}
          cant={[
            "Spend. It holds no laptop key and no phone key, and the relayer only sends calls your phone signed.",
            "Fake an approval. Since PR #19 it marks a request approved only with a real chain transaction, and refused only with your phone's signature.",
            "Read your requests. They're sealed to your phone's key, and the queue only accepts sealed envelopes.",
            "Open the pilot above the walls your phone signed. The chain refuses it.",
          ]}
        />
      </Plate>

      <Plate title="Where the keys live">
        <ul>
          <li><strong>Your laptop key</strong> stays in your laptop's browser, encrypted under your password.</li>
          <li><strong>Your Safety key</strong> stays on your phone, encrypted under its own password. It's the only key that can make a wall bigger.</li>
          <li><strong>The pilot, relayer and bill agent keys</strong> live on our server. Each one is boxed in by the chain: the pilot can't pass your phone's walls, the relayer can't change what your phone signed, and the bill agent can't pass 10 a payment and 25 a day.</li>
        </ul>
      </Plate>

      <Plate title="What's post-quantum">
        <CanCant
          can={[
            "Your phone's Safety key, which signs every wider wall, phone payment, phone seal and pilot change.",
            "Requests to your phone, sealed with a post-quantum key exchange.",
            "Pairing, which mixes a post-quantum key with a classical one.",
            "Your laptop key's window to the account, signed with both kinds of key.",
          ]}
          cant={[
            "Your laptop's everyday payments, which use a classical key. A quantum attacker who breaks it gets what a laptop thief gets: what's inside your walls.",
            "The pilot and bill agent keys, which are classical too.",
          ]}
        />
      </Plate>

      <Plate title="What you still have to trust">
        <p>The web app is served from our server. A bad deployment could send your browser bad code. The walls still hold, and wider walls still wait about an hour and need your phone, but your unlocked laptop could lose what's inside its walls. A locally built app would remove that, and this one isn't. There's been no independent audit.</p>
      </Plate>

      <UnderTheHood>
        <ul>
          <li>The contracts have no admin, no proxy and no <span className="mono">ecrecover</span>.</li>
          <li>The relayer allowlist in <span className="mono">app/server/relayer.ts</span> is <span className="mono">spendWithApproval</span>, <span className="mono">breakGlassWithApproval</span>, <span className="mono">queueLoosen</span>, <span className="mono">executeLoosen</span>, <span className="mono">sealWithApproval</span>, <span className="mono">cancelSafetyChangeWithApproval</span>, <span className="mono">setPilotWithApproval</span>, <span className="mono">confirmSafety</span>, and <span className="mono">deploy</span> on the factory. It refuses any address that isn't a Bulkhead account and simulates first.</li>
          <li><span className="mono">settle</span> in <span className="mono">app/server/queue.ts</span> needs a successful transaction to the account, mined after the request, used once. A refusal needs the phone's ML-DSA-87 signature over that request id, with a single-use nonce.</li>
          <li>The phone key is ML-DSA-87, checked on chain with <span className="mono">pqcVerify</span> and <span className="mono">pqcKeyStatus</span>. Requests use QoreSeal ML-KEM. Pairing uses ML-KEM-1024 with X25519. The laptop's window is hybrid-signed after it registers its own post-quantum key.</li>
          <li>Laptop and phone keys use AES-GCM under PBKDF2-SHA256 at 600,000 iterations. Server keys are Vercel environment variables.</li>
          <li>The full threat model is <span className="mono">docs/THREAT_MODEL.md</span>.</li>
        </ul>
      </UnderTheHood>
    </>
  ),
};

export const onChain: DocPage = {
  slug: "see-it-on-chain",
  section: "proof",
  title: "See it on chain",
  lead: "Every claim in these docs was tested on QoreChain testnet. Here are the transactions, so you can check them yourself.",
  body: () => (
    <>
      <Plate title="Before you click" tone="dark">
        <p className="docs-rule">On the explorer, choose Testnet at the top first.</p>
        <p>The explorer opens on mainnet, so testnet links show "not found" until you switch.</p>
      </Plate>

      <Plate title="One full run, 27 November (round 30)">
        <p>A new account, made through the live app. Then a stolen laptop key at night. In order:</p>
        <Rows items={[
          { head: <><span>1. The account is created. </span><Tx hash="1C97E57F64420B3DF39C6A1CD08EF01782E33FEC65A26F6757137B04F0732ECF" label="1C97E57F…2ECF" /></>, lines: [
            ["Proves", "The phone approved the account and our relayer deployed it. The laptop alone couldn't."],
            ["Doesn't prove", "The pairing. That happened off chain, so it leaves no transaction."],
          ] },
          { head: <><span>2. Quiet hours saved, the wall drops to 0.25. </span><Tx hash="F7C8655D38DA4CB29F107CBDE9B071863AACF0CAF972074BB0F0B462999657FA" label="F7C8655D…57FA" /></>, lines: [
            ["Proves", "The pilot lowered the live wall on chain as soon as the hours were saved."],
            ["Doesn't prove", "That the pilot always acts at once. A scheduled change can lag by some minutes."],
          ] },
          { head: <><span>3. A stolen laptop key tries 5.00. It's held. </span><Tx hash="34A669A4B970159795F06247C0E70BFA2C6F461434B8FEBEFBFCDF802FE58EF3" label="34A669A4…8EF3" /></>, lines: [
            ["Proves", "A payment over the night wall moved nothing, and the chain said why."],
            ["Doesn't prove", "What happens over the phone-signed walls. That's the round 22 seal below."],
          ] },
          { head: <><span>4. The tripwire closes every wall to zero. </span><Tx hash="BF333A249921DFDDEDC9CE63D4DDB2079531F8A6A1C61E1974727EE8636B6AE7" label="BF333A24…6AE7" /></>, lines: [
            ["Proves", "The pilot saw the held payment and shut the wall 56 seconds later."],
            ["Doesn't prove", "A fixed reaction time. The check runs every 5 minutes, and GitHub can run it late."],
          ] },
          { head: <><span>5. The phone reopens it, back to 0.25. </span><Tx hash="8635349518ACCEEE85703B4078276A0CEF9BB5A766BF5AA8CF0960DCBF876221" label="86353495…6221" /></>, lines: [
            ["Proves", "After the phone signed, the pilot returned the wall to its night level."],
            ["Doesn't prove", "The phone's signature itself. That was checked by our server against the phone's on-chain key, so it isn't in this transaction."],
          ] },
        ]} />
      </Plate>

      <Plate title="Two earlier runs">
        <Rows items={[
          { head: <><span>Stolen-key seal, 21 November (round 22). </span><Tx hash="52E66F3E23B4A78F7BA5226ABD93687A565E19F256F4DB29E34A92666EF6889C" label="52E66F3E…889C" /></>, lines: [
            ["What", "A stolen key tried 6.00 over a 5.00 per-payment wall."],
            ["Proves", "The transaction succeeded, the account sealed itself, and nothing moved."],
            ["Doesn't prove", "Anything about the pilot. This test account was made before the pilot existed."],
          ] },
          { head: <><span>"about 4 until 14:00, shopping", 21 November (round 26b). </span><Tx hash="5C1330D560838261BDE608FC75E47880E58C5B049BA784516C7EA0AC2C79FAC7" label="5C1330D5…FAC7" /></>, lines: [
            ["What", "Someone typed that sentence into the pilot. The AI read 4 and 14:00."],
            ["Proves", "Code opened the wall to 4.00, inside the phone-signed ceiling."],
            ["Doesn't prove", "That the AI always reads correctly. It doesn't have to: whatever it reads, code clamps it to your ceiling and your hours."],
          ] },
        ]} />
      </Plate>

      <UnderTheHood>
        <ul>
          <li>Round 30 ran on v4 account <span className="mono">0x29dd179f39d79Dd064F3FE5AFFe4A11b2914D682</span>. The held payment emitted <span className="mono">HeldByPilot</span> and returned tx code 0. The tripwire came 56 seconds after it, by block time.</li>
          <li>Round 22 ran on the agent compartment demo account <span className="mono">0x1c548456DE8683d816409eceBd19D3C4BAD75a5E</span>. EVM hash <span className="mono">0x687fb72d…878b</span>.</li>
          <li>Round 26b ran on v3 account <span className="mono">0x6759AD2986A2CFABBC1be669c7eaad7c8d7382df</span>. EVM hash <span className="mono">0x72cf2e47…04d2</span>.</li>
          <li>These links use native hashes and go through <span className="mono">/api/tx</span>. Every run, including refusals that leave no transaction, is in <span className="mono">docs/DEPLOYMENTS.md</span> and the README proof table.</li>
        </ul>
      </UnderTheHood>
    </>
  ),
};

export const notYet: DocPage = {
  slug: "what-it-doesnt-do-yet",
  section: "proof",
  title: "What it doesn't do yet",
  lead: "Bulkhead is a working test version. Here's what's missing, so you don't count on it.",
  body: () => (
    <>
      <Plate title="It's test money only" tone="dark">
        <p className="docs-rule">Bulkhead runs on QoreChain testnet. There's no mainnet version.</p>
      </Plate>

      <Plate title="Not in the app yet">
        <ul>
          <li><strong>Setting a recovery account.</strong> "Set my recovery account" in Account only tells you to create one first. New accounts start without one, so "Send everything to my recovery account" has nowhere to send.</li>
          <li><strong>Unsealing.</strong> The contract lets your phone unseal after the usual wait, but no screen asks for it yet. A sealed account stays sealed in the app.</li>
          <li><strong>Pausing or cutting off the bill agent.</strong> There's no pause or revoke button. Its key does run out on its own after about an hour unless renewed.</li>
          <li><strong>A bill agent per person.</strong> Everyone shares one agent account and one 25-a-day cap on the chain.</li>
          <li><strong>A morning note</strong> telling you what happened overnight.</li>
          <li><strong>A lost phone, end to end.</strong> The contract can replace a lost phone: the account seals at once and the switch waits about three days, and your old phone can stop it. Account has a "Lost your phone?" section that starts this. It has only been proven on chain on an older test account, not through the app.</li>
          <li><strong>Watchers.</strong> The contract lets a watcher pause spending, but no watcher service runs.</li>
        </ul>
      </Plate>

      <Plate title="Limits of what's built">
        <ul>
          <li><strong>One pilot server.</strong> One server holds the pilot key. The chain bounds it, but if it's down your walls just stay where they were.</li>
          <li><strong>It runs every 5 minutes.</strong> The pilot runs from a GitHub schedule and when you open the app. GitHub can run late, so a tripwire or a morning opening can lag by some minutes. Bills run once a day, at 10:17 UTC.</li>
          <li><strong>Daytime asks need only the laptop.</strong> In the day, your laptop alone can ask the pilot for more, up to your phone's ceiling. Loosening the schedule itself needs the phone.</li>
          <li><strong>The web app comes from our server.</strong> A bad deployment could serve bad code. There's no locally built app.</li>
          <li><strong>Older accounts.</strong> Accounts from the older v3 contracts wait about an hour to add the pilot.</li>
          <li><strong>Reading the chain goes through us.</strong> The public chain API doesn't allow browser reads, so the app reads through our gateway.</li>
          <li><strong>No independent audit.</strong> The contracts have their own tests only.</li>
        </ul>
      </Plate>

      <UnderTheHood>
        <ul>
          <li>"Set my recovery account" in <span className="mono">Settings.tsx</span> throws before sending anything. Setup deploys with <span className="mono">recovery</span> set to zero, so <span className="mono">breakGlass</span> reverts <span className="mono">NoRecovery</span>.</li>
          <li>No screen sends the <span className="mono">Unseal</span> or <span className="mono">SetRecovery</span> intents, though <span className="mono">app/src/chain/requests.ts</span> can encode them.</li>
          <li>The lost-phone path is <span className="mono">proposeSafety</span>, <span className="mono">cancelSafetyChangeWithApproval</span> and <span className="mono">confirmSafety</span>, with <span className="mono">safetyDelay</span> of 182,000 blocks in the app. Its live run was round 23 on v2 test account <span className="mono">0x5412c0F2…d0Ca</span>.</li>
          <li>The laptop can remove the pilot at once with <span className="mono">removePilot</span> on the contract. The app has no button for it.</li>
          <li>The full list, with open items, is in the README "Honest limits" and <span className="mono">docs/THREAT_MODEL.md</span>.</li>
        </ul>
      </UnderTheHood>
    </>
  ),
};
