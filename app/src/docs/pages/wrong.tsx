// "When something goes wrong": real messages from the app, each with why and the fix.
// Every fact here has a row in docs/CLAIMS.md.
import type { DocPage } from "../pages";
import { Plate, UnderTheHood, Rows } from "../Parts";

const q = (s: string) => <span>"{s}"</span>;

export const notWorking: DocPage = {
  slug: "something-isnt-working",
  section: "wrong",
  title: "Something isn't working",
  lead: "Find the message you saw. Each one says what happened and what to do next. Most of the time, nothing has moved.",
  body: () => (
    <>
      <Plate title="On the laptop">
        <Rows items={[
          { head: q("Unlock your laptop key first."), lines: [
            ["Why", "Your laptop key is only open while the page is open. A reload locks it again."],
            ["Fix", "Type your password in the \"Unlock your laptop key\" box at the top of the screen, then try again."],
          ] },
          { head: q("Needs your phone"), lines: [
            ["Why", "The payment doesn't fit your walls. The line under it says which one: per payment, what can leave today, your Savings floor, or a sealed account."],
            ["Fix", "Press \"Ask my phone\" and approve it there. Or pay a smaller amount."],
          ] },
          { head: q("Pair your phone first. Widening a wall needs it."), lines: [
            ["Why", "This browser has no record of the phone that guards this account."],
            ["Fix", "Use the browser you set up with. The pairing is saved there."],
          ] },
          { head: q("This change was already used. Try again."), lines: [
            ["Why", "Every pilot or bills change your laptop signs works once. The same signed change arrived twice."],
            ["Fix", "Press the button again. It signs a fresh change."],
          ] },
          { head: q("This change is too old. Try again."), lines: [
            ["Why", "A signed change must reach our server within 5 minutes. Your laptop's clock may be off."],
            ["Fix", "Check the laptop's clock, then try again."],
          ] },
          { head: q("The request expired before your phone approved it."), lines: [
            ["Why", "A request waits 10 minutes for your phone. Nobody approved it in time, so nothing moved. Pay shows \"This request expired before your phone answered. Nothing moved.\""],
            ["Fix", "Send it again from the laptop, then approve it on the phone while it's counting down."],
          ] },
          { head: q("The pilot said no. See why above."), lines: [
            ["Why", "The line above says why. Most often it's inside your quiet hours, the amount is more than your phone signed for a day, or the tripwire has closed your wall."],
            ["Fix", "In quiet hours, pay with \"Ask my phone\" on Pay. For a closed wall, use \"Ask my phone to reopen it\"."],
          ] },
          { head: q("We can't reach QoreChain right now. Your walls hold on chain without us."), lines: [
            ["Why", "The app can't read the chain through our gateway at the moment."],
            ["Fix", "Wait and it retries. Your walls don't depend on us. Payments pause until the app can check them."],
          ] },
        ]} />
      </Plate>

      <Plate title="On the phone">
        <Rows items={[
          { head: q("This phone's account needs a little QOR for gas"), lines: [
            ["Why", "The phone pays a small fee once, to register its keys on the chain."],
            ["Fix", "Send a little QOR to the qor1 address it shows. Approvals after that are paid by our relayer."],
          ] },
          { head: q("Expired. Ask again from your laptop."), lines: [
            ["Why", "The 10 minutes ran out before you approved."],
            ["Fix", "Send the request again from the laptop."],
          ] },
          { head: q("This request doesn't match what your laptop asked for. Don't approve it."), lines: [
            ["Why", "The request wasn't sealed to this phone, was changed on the way, or names a different account."],
            ["Fix", "Don't approve it. If you didn't ask for anything, press \"I didn't ask for this\"."],
          ] },
          { head: <span>"The chain refused it. Nothing changed." or "Not approved. The chain would refuse this: …"</span>, lines: [
            ["Why", "Our relayer tries every phone call against the chain before sending it. The chain said no, so nothing was sent and no fee was paid. The message usually names the reason. See the list below."],
            ["Fix", "Read the reason, fix that, and ask again from the laptop."],
          ] },
        ]} />
      </Plate>

      <Plate title="On the explorer">
        <Rows items={[
          { head: <span>The explorer says "not found"</span>, lines: [
            ["Why", "The QoreChain explorer opens on mainnet. Bulkhead runs on testnet."],
            ["Fix", "Choose Testnet at the top of the explorer, then open the link again."],
          ] },
        ]} />
      </Plate>

      <Plate title="When the chain names a reason">
        <p>Sometimes a message carries a name from the contract. Here's what each one means.</p>
        <Rows items={[
          { head: <span className="mono">NotTighter</span>, lines: [["Means", "Your laptop tried to make a wall bigger. It can only make walls smaller."], ["Fix", "Lower the number, or use \"Send to my phone\" on Walls."]] },
          { head: <span className="mono">AbovePolicy</span>, lines: [["Means", "The pilot tried to open above the walls your phone signed."], ["Fix", "Widen the walls from your phone first."]] },
          { head: <span className="mono">TooEarly</span>, lines: [["Means", "A wider wall was finished before its wait ended."], ["Fix", "Wait. \"Changes waiting\" shows the minutes left."]] },
          { head: <span className="mono">CancelledByTighten</span>, lines: [["Means", "You tightened something after your phone approved a wider wall, so that wider wall was cancelled."], ["Fix", "Ask your phone again."]] },
          { head: <span className="mono">BadSafetySignature</span>, lines: [["Means", "The signature isn't from the phone this account trusts."], ["Fix", "Approve on the right phone."]] },
          { head: <span className="mono">NonceReused</span>, lines: [["Means", "That phone approval was already used."], ["Fix", "Ask the phone for a fresh approval."]] },
          { head: <span className="mono">Expired</span>, lines: [["Means", "The phone's approval ran past its deadline."], ["Fix", "Ask the phone again."]] },
          { head: <span className="mono">NoRecovery</span>, lines: [["Means", "There's no recovery account to send everything to."], ["Fix", "Set one in Account on your laptop. Your phone approves it, and it takes effect about an hour later."]] },
          { head: <span className="mono">NotEveryday</span>, lines: [["Means", "A call only your laptop key may make came from another key."], ["Fix", "Use the laptop you set up with."]] },
        ]} />
      </Plate>

      <UnderTheHood>
        <ul>
          <li>The laptop key is held in memory after unlock (<span className="mono">unlock</span> in <span className="mono">app/src/chain/wallet.ts</span>). <span className="mono">current()</span> throws the unlock message when it's locked.</li>
          <li>Laptop-signed changes to <span className="mono">/api/pilot</span> and <span className="mono">/api/bills</span> are single-use: <span className="mono">firstUse</span> in <span className="mono">app/server/replay.ts</span> claims each signature once. Each change carries a time that must be within 5 minutes of the server's clock.</li>
          <li>Queued requests expire after <span className="mono">TTL_MS</span>, 10 minutes, in <span className="mono">app/server/queue.ts</span>.</li>
          <li>The relayer runs <span className="mono">estimateGas</span> before sending, so a refused call costs nothing and returns 422.</li>
          <li><span className="mono">/api/tx</span> turns an EVM hash into the native hash the explorer looks up.</li>
        </ul>
      </UnderTheHood>
    </>
  ),
};
