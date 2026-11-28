// "The idea" pages. Every fact here has a row in docs/CLAIMS.md.
import type { DocPage } from "../pages";
import { Plate, UnderTheHood, Compartments, CanCant } from "../Parts";

export const howWallsWork: DocPage = {
  slug: "how-do-the-walls-work",
  section: "idea",
  title: "How do the walls work?",
  lead: "Each wall is a number the chain checks on every payment. Your laptop can lower it at once. Raising it takes your phone and about an hour.",
  body: () => (
    <>
      <Plate title="Three walls on Everyday">
        <p>When you set up, you answer two questions: how much you spend in a normal day, and how much you want to keep. Bulkhead turns that into three walls. You can change any of them before you create the account.</p>
        <Compartments items={[
          { name: "Most per payment", holds: "The biggest single payment your laptop can make.", wall: "Suggested at half your day." },
          { name: "Most per day", holds: "The total your laptop can send in about a day. It refills as the day goes on.", wall: "Suggested at your normal day." },
          { name: "Savings floor", holds: "What stays in Savings. Everyday is only the money above it.", wall: "Leaves only with your phone." },
        ]} />
        <p>The number on your Hull screen, "If your laptop were stolen now, the most it could take", is the smallest of three things: the per-payment wall, what's left of today's wall, and what sits above your Savings floor. It's read from the chain, not guessed.</p>
      </Plate>

      <Plate title="Lower is instant, higher takes your phone" tone="dark">
        <p className="docs-rule">Tightening is one click. Widening waits for your phone, then waits about an hour more.</p>
        <p>On the Walls screen, type new numbers. If every change is tighter, you get "Tighten now" and it's done in one transaction. If any change is wider, you get "Send to my phone". Your phone approves it, and it takes effect about an hour later. If you tighten anything in that hour, the wider change is cancelled.</p>
        <p>That hour is there for you. If someone tricks you into approving a bigger wall, you have time to see it under "Changes waiting" and cancel it with any tighten.</p>
      </Plate>

      <Plate title="What happens when a payment hits a wall">
        <CanCant
          can={[
            "Pay anything inside the walls, from your laptop, with no phone.",
            "Ask your phone for one payment over the walls. That moves at once, with no wait.",
            "Seal everything from the Walls screen. Nothing leaves until your phone opens it again.",
          ]}
          cant={[
            "Send a payment over the walls your phone signed. The account seals itself and nothing moves.",
            "Send a payment over the pilot's lower wall. It's held, and nothing moves.",
            "Spend Savings from the laptop, ever.",
          ]}
        />
        <p>Pay checks your walls before it sends anything. If a payment wouldn't fit, the Pay button is replaced by "Ask my phone", so you don't seal your own account by accident. Seals are for stolen keys.</p>
      </Plate>

      <Plate title="The pilot's wall sits inside yours">
        <p>The walls your phone signed are the ceiling. The pilot moves a second, lower wall under that ceiling through your day: low in your quiet hours, up to your daytime level when you're awake. It can never go above the ceiling, and your laptop can only push it down.</p>
      </Plate>

      <UnderTheHood>
        <ul>
          <li>The walls are the <span className="mono">Policy</span> for each token in <span className="mono">BulkheadAccount</span>: <span className="mono">perTxCap</span>, <span className="mono">periodCap</span> and <span className="mono">floor</span>. <span className="mono">spend</span> checks all three, plus an optional payee list that the app leaves off.</li>
          <li>A day is a period of 60,800 blocks. Blocks come about every 1.42 seconds on QoreChain testnet.</li>
          <li><span className="mono">blastRadius()</span> returns the smallest of the live per-payment cap, the period allowance left and the balance above the floor.</li>
          <li>Tightening calls <span className="mono">tightenPolicy</span>, which reverts <span className="mono">NotTighter</span> if any field is looser. Widening is <span className="mono">queueLoosen</span> with the phone's ML-DSA-87 signature, then <span className="mono">executeLoosen</span> after <span className="mono">loosenDelay</span>, 2,500 blocks in the app.</li>
          <li>Any tighten bumps the account's epoch, so a widening queued before it reverts <span className="mono">CancelledByTighten</span>.</li>
          <li>A spend over the policy emits <span className="mono">Tripped</span> and <span className="mono">Sealed</span> and returns false, inside the same transaction. A spend over the pilot's live wall but inside the policy emits <span className="mono">HeldByPilot</span> and does not seal.</li>
        </ul>
      </UnderTheHood>
    </>
  ),
};
