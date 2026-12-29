// Single source for the site, the registry, the agent skill and llms.txt.
// Props come from the comments in each component. Run `pnpm generate` after editing either.
export const REPO = "marcosotomac/boraui";

export const kinds = {
  chat: "Chat",
  agents: "Agents",
  app: "App",
  navbars: "Navbars",
  sidebars: "Sidebars",
  blocks: "Blocks",
  screens: "Screens",
  pages: "Pages",
  charts: "Charts",
  glances: "Glances",
  motion: "Motion",
  interactive: "Interactive",
  illustrations: "Illustrations",
  backgrounds: "Backgrounds",
} as const;

export type Kind = keyof typeof kinds;

export type ComponentDoc = {
  slug: string;
  name: string;
  kind: Kind;
  description: string;
  useWhen: string;
  avoidWhen: string;
  usage: string;
  behavior: string[];
};

const doc = (kind: Kind, slug: string, name: string, description: string, useWhen: string, avoidWhen: string, usage: string, behavior: string[] = []): ComponentDoc => ({ kind, slug, name, description, useWhen, avoidWhen, usage, behavior });

export const components: ComponentDoc[] = [
  // Chat
  doc("chat", "composer", "Composer", "Where people ask. It carries the model, the freedom of the agent, the voice, the folder and the apps without getting in the way.", "People write to an assistant or to each other.", "It is a search or a single field in a form. Use Text Field.",
    `<Composer
  onSend={({ text, files }) => send(text, files)}
  busy={status === "streaming"}
  onStop={stop}
  accept="image/*,.pdf"
  autonomy={{ options: levels, value: level, onChange: setLevel }}
  models={{ options: models, value: model, onChange: setModel }}
  folders={{ options: folders, value: folder, onChange: setFolder }}
  apps={{ logos: connected, onClick: openApps }}
/>`,
    ["Only onSend is required. Each part shows up when you pass its data.", "Enter sends, Shift Enter adds a line, and confirming a word in Japanese, Chinese or Korean doesn’t send.", "The draft clears at once. A failed send restores it if nobody typed in the meantime.", "onDictate never touches the microphone. Connect it to your own speech to text."]),
  doc("chat", "tool-input", "Tool Input", "A question with the tools it may use in plain sight. Each one opens its name when you turn it on.", "The person decides, on each message, if the agent can search or run code.", "The tools never change. Use Composer.",
    `<ToolInput
  tools={[{ id: "web", label: "Search", icon: <AgentIcon name="retrieve" size={18} /> }]}
  active={active}
  onActiveChange={setActive}
  models={{ options: models, value: model, onChange: setModel }}
  onSend={({ text, tools }) => ask(text, tools)}
/>`,
    ["Every tool is a real toggle button, with its name for screen readers even when only the icon shows.", "Enter sends and Shift Enter adds a line. A failed send gives the text back."]),
  doc("chat", "pill-input", "Pill Input", "A small pill that opens when you write. What you send leaves with the wind.", "A quick message in a corner, a widget or the end of a page.", "People write long questions with files. Use Composer.",
    `<PillInput
  start={<AgentMark name="Support" size={26} label={null} />}
  placeholder="Write to Support"
  onSend={send}
/>`,
    ["The text flies above the pill, so leave about 100 pixels free there.", "With reduced motion the message simply leaves.", "A failed send gives the text back."]),
  doc("chat", "mention-input", "Mention Input", "Write @ and call an app by its name. It drops into the tray and goes with the message.", "A message can bring in apps, files or other agents.", "There are only two or three choices. Use Tool Input.",
    `<MentionInput
  options={[
    { id: "gmail", name: "Gmail", description: "Reads and drafts email", logo: <AppLogo app="gmail" size={20} label={null} /> },
  ]}
  onSend={({ text, mentions }) => ask(text, mentions)}
/>`,
    ["Arrows move through the list, Enter or Tab picks and Escape closes it.", "Erasing the name from the text takes the app out of the tray.", "Give each option a different name."]),
  doc("chat", "voice-input", "Voice Input", "Type, or press the microphone and see your voice become words.", "People can say what they need, then correct it before sending.", "It is a live spoken conversation. This one only writes what it hears.",
    `<VoiceInput
  onListen={(heard, level) => {
    const session = startSpeechToText({ onText: heard, onVolume: level });
    return () => session.stop();
  }}
  onSend={send}
/>`,
    ["It never touches the microphone. Bring your own speech to text and call heard and level.", "What was already written stays, and the voice is added after it.", "Escape or the button stops listening. Nothing is sent on its own."]),
  doc("chat", "depth-input", "Depth Input", "A question, and how deep the agent should go for the answer. The line sinks with it.", "A longer answer costs time or money, and the person should choose.", "The agent decides on its own how long to think.",
    `<DepthInput
  depths={[
    { id: "quick", name: "Quick", hint: "A few seconds" },
    { id: "deep", name: "Deep", hint: "10 min, about $0.40" },
  ]}
  value={depth}
  onChange={setDepth}
  onSend={({ text, depth }) => ask(text, depth)}
/>`,
    ["The depths are real radio buttons, so the arrows change them.", "Say in each hint what it costs, in time or in money."]),
  doc("chat", "message", "Message", "One chat message with a face: retry it, compare the versions and say what was wrong.", "Showing what a person or an assistant wrote.", "It is what the agent did. Use Tool Call.",
    `<Message
  from="assistant"
  mark={<AgentMark name="Support" size={30} label={null} />}
  name="Support"
  streaming={streaming}
  copyText={text}
  onRetry={regenerate}
  versions={{ current, total, onChange: setCurrent }}
  onRate={saveRating}
  reasons={["Not true", "Too long", "Wrong tone"]}
>
  <Markdown>{text}</Markdown>
</Message>`,
    ["Actions wait until the answer ends, so nothing moves under the pointer.", "A bad vote opens the reasons, and onRate is called again with the one they pick.", "Only from and children are required. Each part shows up when you pass its data."]),
  doc("chat", "streaming-answer", "Streaming Answer", "A whole answer from its first word: text, code and sources that arrive without jumps.", "Showing a Markdown answer while a model writes it.", "You want to lay out each part yourself. Use Message.",
    `<StreamingAnswer
  mark={<AgentMark name="Researcher" size={30} label={null} />}
  name="Researcher"
  text={text}
  streaming={streaming}
  sources={sources}
  onRetry={regenerate}
/>`,
    ["Pass all the text so far, not only the new piece.", "Marks that are still open, such as half a bold or a code block, never show as raw signs.", "[1] in the text becomes a citation of the first source."]),
  doc("chat", "conversation", "Conversation", "A transcript that follows new text, lets people read in peace, and ties a knot at every question.", "Messages arrive while people read.", "The list doesn't grow. Use a normal scroll area.",
    `<Conversation trail busy={streaming} jumpKey={lastUserMessage.id}>
  {messages.map((message) => <Message key={message.id} {...message} />)}
</Conversation>`,
    ["It needs a parent with a height and display flex.", "Latest appears when the end is out of view.", "trail finds the questions by itself when you use Message. Each knot shows its question and goes back to it.", "Virtualize very long transcripts yourself."]),
  doc("chat", "reasoning", "Reasoning", "A tangle while it thinks. It pulls straight and ties a bow when the answer is clear.", "The model spends time reasoning before it answers.", "Showing tool activity. Use Tool Call.",
    `<Reasoning
  streaming={streaming}
  startedAt={startedAt}
  durationMs={duration}
  steps={[
    { title: "Read both plans", detail: "Annual is $228, paid once." },
    { title: "Did the sums", detail: "Annual saves $36 a year." },
  ]}
/>`,
    ["Show only the reasoning your provider allows.", "Pass steps, a summary as children, or both."]),
  doc("chat", "sources", "Sources", "Citations that show the exact words behind a claim, and a pile of sources that opens.", "An answer relies on documents or web pages.", "There is one link. Put it in the text.",
    `<p>Refunds take 5 days <Citation number={1} source={sources[0]} /></p>
<Sources items={sources} />`,
    ["Also exports Citation. Rest on it, or focus it, to read the snippet.", "Each source takes a logo. Without one it shows a small page.", "Only http and https become links, since URLs may come from a model."]),
  doc("chat", "question-card", "Question Card", "The agent looks over the card at the answer you point to, and leaves room for your own words.", "The agent can't continue without a decision.", "It needs permission to act. Use Approval Card.",
    `<QuestionCard
  asker={{ name: "Designer" }}
  question="Which plan should the page show first?"
  options={[
    { value: "annual", label: "Annual", description: "Most customers choose it." },
    { value: "monthly", label: "Monthly" },
  ]}
  allowOther
  onAnswer={({ values, other }) => reply(values, other)}
/>`,
    ["The answer is kept if saving fails.", "Inside the card, the number keys pick an answer.", "Give each option a preview to choose by picture, or a logo to choose by app."]),
  doc("chat", "code-block", "Code Block", "Code with color, line numbers and notes from the agent on the exact line.", "Showing code or terminal output people may copy.", "Showing what changed. Use File Diff.",
    `<CodeBlock
  title="checkout.ts"
  code={code}
  highlight={[5]}
  notes={[{ line: 5, text: "This ignored the count before." }]}
/>`,
    ["The built-in colors cover the languages people paste most. Pass children to use your own highlighter.", "Line numbers are drawn, so they never end up on the clipboard."]),
  // Agents
  doc("agents", "agent-fan", "Agent Fan", "Pick a specialist from a hand of character cards.", "Several agents can take the same request.", "You have a large team. Use Agent Tree.",
    `<AgentFan agents={team} value={agentId} onChange={setAgentId} />`,
    ["Each agent needs an id, name and specialty. Optional character and hue come from Agent Mark."]),
  doc("agents", "tool-call", "Tool Call", "One agent tool call in one line, with a live timer, input and output on demand, and retry.", "An agent runs a tool and people should be able to follow or inspect it.", "The agent needs permission first. Use Approval Card, then show the call.",
    `<ToolCall
  title="Search the docs"
  summary="12 results"
  status="success"
  durationMs={840}
  input={{ query: "refund policy" }}
  output={results}
/>`,
    ["Closed details can't be focused, and the live timer is hidden from screen readers.", "Remove secrets from input and output before passing them: everything is shown and can be copied."]),
  doc("agents", "approval-card", "Approval Card", "Asks a person before an agent acts, and recovers when the answer can't be saved.", "An agent is about to spend, send, publish, change or delete something.", "The action is harmless or easy to undo: do it, then offer Undo. For several at once use Approval Inbox or Decision Deck.",
    `<ApprovalCard
  title="Deploy to production?"
  description="Visitors see the new version right away."
  details={[{ label: "Branch", value: "main" }]}
  approveLabel="Deploy"
  onApprove={({ remember }) => approve(run.id, { remember })}
  onDeny={() => deny(run.id)}
/>`,
    ["A double click sends one answer. If the promise rejects, the card offers another try.", "After an answer, focus moves to the result, which is announced.", "The card is only the interface. Enforce the permission on the server."]),
  doc("agents", "task-plan", "Task Plan", "The steps an agent intends to take, and how far it got.", "The work has several steps worth following.", "There is one step. Use Tool Call.",
    `<TaskPlan
  tasks={[
    { id: "1", title: "Read the current page", status: "success" },
    { id: "2", title: "Draft three headlines", status: "running" },
    { id: "3", title: "Publish", status: "queued" },
  ]}
/>`),
  doc("agents", "agent-tree", "Agent Tree", "Who started whom: agents and their helpers, with status, time and cost.", "An agent delegates to other agents.", "There is one agent. Use Task Plan.",
    `<AgentTree
  agents={[{
    id: "lead", name: "Lead", task: "Launch the page", status: "running", cost: 0.12,
    children: [{ id: "copy", name: "Writer", status: "success", durationMs: 8200, cost: 0.04 }],
  }]}
  selectedId={selected}
  onSelect={(agent) => setSelected(agent.id)}
/>`,
    ["Each cost includes everything below it, so pass only the agent's own cost.", "Arrow keys move, open and close. Enter selects."]),
  doc("agents", "trace-waterfall", "Trace Waterfall", "Where the time of a run went, step by step on one timeline.", "Finding out why a run is slow or where it failed.", "People only need to know what happened. Use Task Plan.",
    `<TraceWaterfall
  spans={[
    { id: "a", name: "Run", kind: "agent", start: 0, end: 4200 },
    { id: "b", parentId: "a", name: "Plan", kind: "model", start: 0, end: 1300 },
    { id: "c", parentId: "a", name: "Search", kind: "tool", start: 1300, end: 4200 },
  ]}
/>`,
    ["Spans without an end grow live, and then start must be epoch milliseconds."]),
  doc("agents", "context-meter", "Context Meter", "How full the context window is, and what fills it.", "Long conversations can run out of room.", "Showing money or quotas. Use Usage Overview.",
    `<ContextMeter
  limit={200_000}
  parts={[
    { label: "Conversation", tokens: 64_000 },
    { label: "Files", tokens: 38_000 },
  ]}
/>`,
    ["It warns from 80%."]),
  doc("agents", "file-diff", "File Diff", "What changed in a file, from a unified diff.", "An agent edited text or code.", "Showing a whole file. Use Code Block.",
    `<FileDiff file="src/cart.ts" diff={patch} />`,
    ["Accepts the output of git diff for one file."]),
  doc("agents", "agent-room", "Agent Room", "The team as one liquid. Work stretches out of an agent and melts into the next, and whoever needs you swells up in front.", "People should feel that several agents are working together for them.", "They need numbers or the full history. Use Agent Run.",
    `<AgentRoom
  agents={[
    { id: "lead", name: "Claude", logo: <AiLogo brand="claude" label={null} />, status: "success" },
    { id: "writer", name: "Codex", logo: <AiLogo brand="codex" label={null} />, status: "running", activity: "Writing the patch" },
  ]}
  pass={{ id: "handoff-1", from: "lead", to: "writer", label: "The plan" }}
/>`,
    ["Give each pass a new id: that is what makes it fly.", "An agent with status waiting always takes the front, and it is announced."]),
  doc("agents", "hold-button", "Hold Button", "A confirmation you feel: wind fills the button while you hold it, and leaves if you let go.", "One deliberate action can't be undone, such as deleting or publishing.", "The action is routine or can be undone. Use Button, or Soft Send.",
    `<HoldButton tone="danger" doneLabel="Backups deleted" onConfirm={() => deleteBackups()}>
  Delete 3 backups
</HoldButton>`,
    ["Space and Enter work too, by holding the key.", "Screen readers and voice control, which can only click, confirm with a second click."]),
  doc("agents", "card-pocket", "Card Pocket", "The card of an agent, in its own pocket. The stitches fill as it spends.", "An agent can pay on its own, with a limit.", "You compare what many agents spend. Use Data Table.",
    `<CardPocket
  agent={{ name: "Researcher", character: "peaks" }}
  last4="4821"
  spent={128.5}
  limit={200}
  details={[{ label: "Expires", value: "08/29" }]}
  frozen={frozen}
  onFreeze={setFrozen}
/>`,
    ["Pass only the last four digits. Never send the full number to the browser.", "The spend is also written, so the stitches are never the only way to read it."]),
  doc("agents", "soft-send", "Soft Send", "An agent's action drifts away slowly enough for you to catch it.", "An agent may act without asking, but a person should be able to stop it.", "It needs an explicit yes. Use Approval Card.",
    `<SoftSend
  agent="Support"
  title="Reply to Ana"
  to="ana@example.com"
  seconds={8}
  onSend={() => sendReply(draft.id)}
  onKeep={() => keepDraft(draft.id)}
/>`,
    ["onSend runs only when the time is up. If the page closes earlier, nothing is sent, so schedule it on the server when it must happen."]),
  doc("agents", "agent-flock", "Agent Flock", "A lead and its helpers, flying in formation. Open it and each one lands beside its task.", "One agent hands parts of a job to others, and the place is small.", "People need to see how the parts depend on each other. Use Flow Canvas.",
    `<AgentFlock
  title="New prices"
  lead={{ name: "Claude", brand: "claude" }}
  members={[{ id: "a", name: "Gemini", brand: "gemini", task: "Draw the comparison", status: "running" }]}
  last={{ from: "Claude", to: "Gemini", text: "Put Team in the middle" }}
/>`),
  doc("agents", "agent-watch", "Agent Watch", "One agent kept in view while you do something else. Each finished step ties a bow on its tail.", "An agent works for minutes and may need a yes in the middle.", "People study every step. Use Agent Run.",
    `<AgentWatch
  agent="Publisher"
  job="Release 3.2"
  status="running"
  steps={finished}
  now={{ title: "Writing the notes", startedAt }}
  total={5}
/>`,
    ["With ask, show the exact command. When the card has focus, Y allows it and N refuses it.", "Pass startedAt as a time in milliseconds. The clock runs by itself."]),
  doc("agents", "job-line", "Job Line", "The work waiting for your agents, pegged on a line. Whoever is free takes the next one down.", "Many jobs wait for a few workers.", "There is one job with steps. Use Agent Watch.",
    `<JobLine
  label="Emails to answer"
  waiting={waiting}
  workers={[{ id: "1", name: "Claude", brand: "claude", job: current }]}
  done={137}
  failed={3}
  onRetry={retry}
/>`,
    ["Keep the id of a job when it goes from the line to a worker. That is how it glides from one to the other."]),
  doc("agents", "agent-router", "Agent Router", "Requests come in, one agent reads them and each flies to the right desk. A person can correct it, and it learns.", "One inbox feeds several agents.", "Agents pass the same job to each other. Use Handoff Card.",
    `<AgentRouter
  router="Postman"
  letters={letters}
  desks={[{ id: "billing", name: "Billing", note: "Money and invoices" }, { id: "ana", name: "Ana", note: "When it isn’t sure", person: true }]}
  onCorrect={(letter, desk) => teach(letter, desk)}
/>`,
    ["A letter without a desk is being read. Give it a desk and it flies there.", "Always include a person for what the agent isn’t sure about."]),
  doc("agents", "agent-mark", "Agent Mark", "Twelve hand-drawn wind creatures that give each agent a face and a mood.", "Several agents appear and people should tell them apart at a glance.", "It stands for a person. Use their photo or initials.",
    `<AgentMark name="Researcher" status="running" />`,
    ["A name always gets the same character and color, on every screen. Pass character and hue to choose them yourself.", "It looks around while running, looks up at you while waiting and sleeps while queued. Keep the state in words nearby."]),
  doc("agents", "agent-presence", "Agent Presence", "Who is working right now, with whoever needs you first.", "The header or sidebar of an app where agents work in the background.", "People need the detail of each agent. Use Agent Tree.",
    `<AgentPresence
  agents={[
    { name: "Writer", status: "running", activity: "Drafting the copy" },
    { name: "Publisher", status: "waiting", activity: "Wants to publish the page" },
  ]}
  onClick={openAgents}
/>`,
    ["Agent names must be unique in the list."]),
  doc("agents", "handoff-card", "Handoff Card", "One agent gives its work to another, and you see exactly what goes with it.", "Work moves between agents, or from an agent to a person.", "An agent only calls a helper and keeps the work. Use Agent Tree.",
    `<HandoffCard
  from="Researcher"
  to="Writer"
  task="Write the pricing page copy"
  status="passing"
  reason="The comparison is done."
  carries={[{ label: "Competitor notes", detail: "3 pages" }]}
/>`,
    ["List in carries what the next agent really receives. Missing context is the usual reason a handoff fails."]),
  doc("agents", "autonomy-dial", "Autonomy Dial", "How far an agent may go alone, with the consequences in view.", "Someone decides how much an agent can do without asking.", "Each permission is set on its own. Use Switch, as in Settings Screen.",
    `<AutonomyDial
  levels={[
    { value: "ask", label: "Ask first", description: "It waits for your yes.", asks: ["Refunds"] },
    { value: "routine", label: "Routine", description: "It asks about the rest.", alone: ["Refunds under $50"] },
  ]}
  value={level}
  onChange={setLevel}
/>`,
    ["The dial is only the interface. Enforce the limits on the server."]),
  doc("agents", "run-replay", "Run Replay", "A finished run you can play again, moment by moment.", "Understanding how an agent got to a result, or where it went wrong.", "The question is where the time went. Use Trace Waterfall.",
    `<RunReplay
  durationMs={18_400}
  events={[
    { id: "1", at: 0, agent: "Lead", title: "Planned the work" },
    { id: "2", at: 5400, agent: "Researcher", title: "Couldn’t open the page", status: "error" },
  ]}
  onEvent={(event) => showStateAt(event.id)}
/>`,
    ["On the timeline, arrow keys jump from event to event."]),
  doc("agents", "app-logo", "App Logo", "The real logos of Gmail, Outlook, Slack, Notion, GitHub and twenty-one more.", "Naming the app where an agent reads or acts.", "It would suggest a partnership or an endorsement that doesn't exist.",
    `<AppLogo app="gmail" size={24} />`,
    ["The marks belong to their owners. Don't recolor, stretch or redraw them.", "The vector files come from svgl, under the MIT license."]),
  doc("agents", "tech-logo", "Tech Logo", "The real logos of Python, React, Docker, LangGraph and twenty-six more.", "Saying what something is built with.", "It would suggest an endorsement that doesn't exist.",
    `<TechLogo tech="python" size={24} />`,
    ["The marks belong to their owners. Don't recolor, stretch or redraw them.", "Black marks follow the text color. Put them on a light tile when all of them must look alike."]),
  doc("agents", "ai-logo", "AI Logo", "The real logos of Claude, Codex, Antigravity, Kimi and fourteen more.", "Saying which model or product does the work.", "It would suggest a partnership or an endorsement that doesn't exist.",
    `<AiLogo brand="claude" size={24} />`,
    ["The marks belong to their owners. Don't recolor, stretch or redraw them.", "The vector files come from Lobe Icons, under the MIT license."]),
  doc("agents", "status-icon", "Status Icon", "One icon per state, the same everywhere.", "Showing the state of agent work beside its name.", "It would be decoration.",
    `<StatusIcon status="running" />`,
    ["Pass label={null} when the text beside it already says the state."]),
  doc("agents", "agent-icon", "Agent Icon", "A set of original glyphs for orchestration, memory and inference.", "An agent action needs a recognizable mark.", "A status needs a live indicator. Use Status Icon.",
    `<AgentIcon name="handoff" label="Transfer to another agent" />`,
    ["Icons inherit text color. Leave label out when text already names the action.", "Use agentIconNames to build a picker."]),
  doc("agents", "source-dropzone", "Source Dropzone", "Choose local documents for an agent to read.", "You need a file picker for retrieval sources.", "You need to review the entire batch. Use Source Import.",
    `<SourceDropzone extensions={[".md", ".txt"]} onFiles={setFiles} />`,
    ["Drop files or use the keyboard to browse. Verify authorization, content and file limits on the server."]),
  doc("agents", "checkpoint-tree", "Checkpoint Tree", "Rewindable agent history with branched lanes, rollback preview and safe two-step rewind.", "People should be able to inspect snapshots, fork an approach or roll an agent back.", "You only need a read-only replay. Use Run Replay.",
    `<CheckpointTree
  checkpoints={checkpoints}
  currentId={current}
  onRewind={(cp) => rewindRun(cp.id)}
  onFork={(cp) => forkRun(cp.id)}
/>`,
    ["Confirming a rewind highlights which later steps on that branch will be discarded before anything runs.", "Arrow keys, Home and End navigate snapshots."]),
  doc("agents", "agent-consensus", "Agent Consensus", "Compares parallel proposals from multiple agents with converging lanes to pick or merge them.", "Several agents propose competing answers or plans and a person chooses the winner.", "One agent hands off sequentially to another. Use Handoff Card.",
    `<AgentConsensus
  question="How should we handle retries?"
  agreement="majority"
  proposals={proposals}
  onChoose={(proposal) => applyProposal(proposal.id)}
  onSynthesize={(all) => mergeProposals(all)}
/>`,
    ["A rejected choice keeps the proposals open and shows the error so you can try again.", "After a decision succeeds, focus moves to the status confirmation."]),
  doc("agents", "token-flow", "Token Flow", "Architectural flow conduit showing prompt, cached, reasoning and output tokens with throughput and cost.", "Showing how one turn or run spent tokens and whether prompt caching helped.", "Showing how full the context window is. Use Context Meter.",
    `<TokenFlow
  input={14_200}
  cached={38_600}
  reasoning={4_180}
  output={1_420}
  tokensPerSec={86}
  ttftMs={340}
  cost={0.0412}
  streaming={streaming}
/>`,
    ["Derives total tokens and cache hit rate automatically.", "Flow packets pause cleanly when prefers-reduced-motion is set."]),
  doc("agents", "model-picker", "Model Picker", "Compare and switch AI models with official brand marks, context windows, cost and capabilities.", "People choose between models with different strengths, limits or prices.", "There are two or three plain choices with no metadata. Use Menu.",
    `<ModelPicker
  models={models}
  value={model}
  onChange={setModel}
/>`,
    ["Uses native popover positioning so the list is never clipped by a card or sidebar.", "Search ignores accents and matches name, provider, speed and capabilities."]),
  // App
  doc("app", "button", "Button", "A button that keeps its width and keyboard focus while it loads.", "Someone triggers an action.", "It goes to another page. Use a link.",
    `<Button loading={saving} onClick={save}>
  Save changes
</Button>`,
    ["While loading it uses aria-disabled, not disabled, so keyboard focus stays.", "Loading also blocks form submission from that button.", "Accepts every native button prop. type defaults to \"button\"."]),
  doc("app", "text-field", "Text Field", "A labeled input whose error unfolds without a jump.", "Asking for a short text or number.", "The answer is one of a few options. Use Segmented Control or Menu.",
    `<TextField label="Email" type="email" name="email" error={errors.email} />`,
    ["Accepts every native input prop except prefix."]),
  doc("app", "switch", "Switch", "A setting that is on or off.", "The change applies on its own.", "It is one of several choices in a form. Use checkboxes.",
    `<Switch label="Weekly summary" description="Every Monday by email." checked={on} onChange={(event) => setOn(event.target.checked)} />`,
    ["Accepts every native checkbox prop."]),
  doc("app", "segmented-control", "Segmented Control", "Two to five options with a pill that slides between them.", "Switching a view or a period.", "Options are long or many. Use Menu.",
    `<SegmentedControl
  label="Period"
  options={[{ value: "7d", label: "7 days" }, { value: "30d", label: "30 days" }]}
  value={period}
  onChange={setPeriod}
/>`),
  doc("app", "range-slider", "Range Slider", "One value, six ways to feel it: a string, a wave, a tank, a bead, a ruler and stops.", "Choosing an amount where the feeling matters as much as the number.", "People know the exact number. Use Text Field.",
    `<RangeSlider
  variant="tank"
  label="Monthly budget"
  max={500}
  step={10}
  format={(value) => "$" + value}
  value={budget}
  onChange={setBudget}
/>`,
    ["Below there is always a native range input, so keys, touch and screen readers work the same in the six.", "format is also what a screen reader says.", "Use stops when each step has a name."]),
  doc("app", "menu", "Menu", "Actions or a single choice, opened from a button.", "There are several actions on one thing, or a choice like the model.", "There are more than about ten items. Use Command Menu.",
    `<Menu
  trigger="Sonnet"
  label="Model"
  items={[
    { label: "Opus", description: "Hard problems", checked: false, onSelect: () => {} },
    { label: "Sonnet", description: "Everyday work", checked: true, onSelect: () => {} },
  ]}
/>`,
    ["Arrow keys, Home, End and typing a name all work.", "Uses the native popover, so nothing can cover or clip it."]),
  doc("app", "command-menu", "Command Menu", "Search every action from the keyboard.", "The app has many places or actions and frequent users.", "There are a few actions. Show them.",
    `<CommandMenu
  open={open}
  onOpenChange={setOpen}
  commands={[{ id: "new", label: "New chat", group: "Chats", shortcut: "N", onSelect: createChat }]}
/>`,
    ["Opens with Command K or Control K. Offer a visible button too.", "Search ignores accents and word order."]),
  doc("app", "dialog", "Dialog", "A focused question or a short form above the page.", "People must finish or cancel before going on.", "It can be shown in the page.",
    `<Dialog
  open={open}
  onClose={() => setOpen(false)}
  title="Rename project"
  footer={<Button onClick={rename}>Rename</Button>}
>
  <TextField label="Name" value={name} onChange={(event) => setName(event.target.value)} />
</Dialog>`,
    ["Uses the native dialog: focus stays inside and returns when it closes."]),
  doc("app", "toast", "Toast", "A short confirmation, with room for Undo.", "Something finished and people may want to undo it.", "People must act on it. Show it in the page.",
    `// once, near the root
<Toaster />

// anywhere
toast({ title: "Project archived", action: { label: "Undo", onClick: restore } });`,
    ["Hover or focus stops the clock.", "Errors that block the task belong next to their cause, not here."]),
  doc("app", "data-table", "Data Table", "Rows you can sort and select, with loading, empty and error built in.", "People compare many things with the same fields.", "There are thousands of rows. Page them on the server.",
    `<DataTable
  label="Runs"
  rows={runs}
  rowId={(run) => run.id}
  columns={[
    { key: "name", header: "Run", value: (run) => run.name, sortable: true },
    { key: "cost", header: "Cost", value: (run) => run.cost, align: "end", sortable: true },
  ]}
/>`,
    ["Sorting happens in the browser, on the rows you pass."]),
  doc("app", "key-figures", "Key Figures", "The few numbers that answer the question, each with the breeze that brought it here.", "Two to four numbers sum up an answer or a page.", "People compare many rows. Use Data Table.",
    `<KeyFigures than="than last year" figures={[{ label: "Revenue", value: "$1.16M", change: 22.4, trail: weekly }]} />`,
    ["The words more and less say the direction, so color is never alone.", "Set lowerIsBetter when going down is good news."]),
  doc("app", "commit-calendar", "Commit Calendar", "The calendar every developer knows, a year of days in one bar. A breeze fills it in, and the days near the pointer rise to meet it.", "Show when somebody works: commits, runs, posts.", "You have less than two months. Use Bar Chart.",
    `<CommitCalendar
  label="Contributions on GitHub"
  days={days.map((day) => ({ date: day.date, count: day.count }))}
/>`,
    ["Left and right move a week, up and down move a day, and each day is read aloud.", "Colors follow quartiles of the busy days, so one huge day doesn\u2019t fade the others.", "Pass every day, also those with zero."]),
  doc("app", "year-meadow", "Year Meadow", "A year of work as a meadow. Every day is a blade of grass, the best ones bloom, and a small creature walks you to the day you point at.", "You want people to enjoy a year of activity: contributions, runs, workouts.", "People compare exact amounts. Use Bar Chart.",
    `<YearMeadow
  label="Contributions on GitHub"
  days={days.map((day) => ({ date: day.date, count: day.count }))}
  walker={{ name: "Pip", character: "sprout", hue: "pink" }}
/>`,
    ["Arrow keys walk one day, Page Up and Page Down walk a month, and each day is read aloud.", "Keep the array stable between renders, or the meadow grows again.", "Short pale grass means nothing happened that day."]),
  doc("app", "tide-chart", "Tide Chart", "A line against its past. Drag over the part you don’t understand and ask about it.", "Something changes over time, and people wonder why.", "You compare separate things. Use Bar Chart.",
    `<TideChart
  label="Weekly revenue"
  data={weeks}
  names={{ now: "This year", before: "Last year" }}
  format={(value) => "$" + Math.round(value / 1000) + "K"}
  onAsk={({ from, to }) => ask(weeks[from].label, weeks[to].label)}
/>`,
    ["Arrow keys read each point, and Shift with the arrows chooses a stretch.", "Points with a range are drawn as a forecast with its likely limits.", "Screen readers get a table with every value."]),
  doc("app", "folder-nest", "Folder Nest", "A folder that shows what it keeps. Come closer and the papers look out to see who it is.", "People choose between a few folders.", "There are more than about twenty. Use Data Table.",
    `<FolderNest name="Winter launch" detail="12 files, shared" peek={[<AppLogo key="figma" app="figma" label={null} />]} onOpen={open} />`),
  doc("app", "badge", "Badge", "A word or two about the state of something.", "A state helps to scan a list.", "It is only there to add color.",
    `<Badge tone="success">Paid</Badge>`),
  doc("app", "empty-state", "Empty State", "What goes here, and how to start.", "A list, table or page has nothing to show.", "The content is still loading.",
    `<EmptyState title="No projects yet" description="Projects keep chats and files together." action={<Button>Create a project</Button>} />`),  doc("app", "site-header", "Site Header", "The top of a public page, with links that fold into a menu when they don’t fit.", "Pages people can visit without an account.", "They are inside the app. Use App Shell.",
    `<SiteHeader
  brand={<a href="/">Acme</a>}
  links={[{ label: "Pricing", href: "/pricing" }, { label: "Changelog", href: "/changelog" }]}
  current="/pricing"
  action={<a href="/start">Start free</a>}
/>`),

  doc("app", "file-tree", "File Tree", "Files on a thread that runs from the top to the one that is open. It shows what changed and who is writing.", "People move around a project, or watch an agent work in it.", "There is one level. Use a list.",
    `<FileTree
  items={[{ id: "app", name: "app", items: [{ id: "app/page.tsx", name: "page.tsx", icon: <TechLogo tech="react" size={17} label={null} />, added: 12 }] }]}
  value={file}
  onOpen={setFile}
  defaultOpen={["app"]}
/>`,
    ["Arrows move and open folders, and typing a name goes to it.", "When the open file is inside a closed folder, the thread ends at the folder."]),
  doc("app", "person-mark", "Person Mark", "The initials of people without a photo, each on its own paper. The same name always gets the same one.", "A list of people has missing photos.", "You have the photo, or it is an agent. Use Agent Avatar for agents.",
    `<PersonMark name="Marta Quispe" size={40} />`,
    ["It is made from the name, on the device. Nothing is requested.", "It guesses nothing about the person. Let them upload a photo."]),

  // Blocks
  doc("blocks", "draft-review", "Draft Review", "Edit a proposed reply, read the evidence and seal the approved draft.", "A person checks agent-written messages before delivery.", "A decision needs no editing. Use Approval Card.",
    `<DraftReview
  key={draft.id}
  destination="gmail"
  recipient={draft.to}
  value={text}
  onChange={setText}
  onApprove={saveDraft}
  evidence={sources}
/>`,
    ["Saving a draft does not send it. Reject the promise to keep edits for retry."]),
  doc("blocks", "voice-session", "Voice Session", "A voice agent that shows when it can hear you and lets you interrupt an answer.", "You already have audio events and a transcript.", "You need to record or transcribe audio. This is the interface only.",
    `<VoiceSession
  agent="Echo"
  phase={session.phase}
  transcript={session.transcript}
  partial={session.streaming}
  onStart={connect}
  onEnd={disconnect}
  onInterrupt={stopReply}
/>`,
    ["The demo plays a scripted exchange without using the microphone. Connect your own audio transport in your app."]),

  doc("blocks", "source-import", "Source Import", "Review the files an agent will be able to use before adding them to memory.", "People need to check a batch before indexing it.", "Files are temporary chat attachments. Use Composer.",
    `<SourceImport agent={agent.name} onImport={indexDocuments} />`,
    ["Accepts up to eight documents at a time. A rejected batch stays available to retry."]),

  doc("blocks", "agent-chat", "Agent Chat", "A complete chat: answers, reasoning, tools, approvals, sources and a model menu.", "Adding an assistant to a product.", "You need the whole page with its history. Use Chat Screen.",
    `<AgentChat
  messages={messages}
  busy={status === "streaming"}
  onSend={send}
  onStop={stop}
  onDecide={(id, approved) => decide(id, approved)}
  renderText={(text) => <Markdown>{text}</Markdown>}
/>`,
    ["It holds no messages and calls no API: map your data to messages and parts.", "Give the parent a height."]),
  doc("blocks", "agent-run", "Agent Run", "One run in full: plan, agents, timeline and context.", "People follow or debug the work of several agents.", "They only need the result. Show the result.",
    `<AgentRun
  title="Launch the pricing page"
  status="running"
  tasks={tasks}
  agents={agents}
  spans={spans}
  context={{ limit: 200_000, parts }}
  onStop={stop}
/>`,
    ["Use the same id for an agent and its span to select them together."]),
  doc("blocks", "approval-inbox", "Approval Inbox", "Everything waiting for a person, answered one after another.", "Several agents ask for permission.", "The request belongs to one chat. Use Approval Card there.",
    `<ApprovalInbox requests={requests} onApprove={approve} onDeny={deny} />`,
    ["Remove a request from the list once its promise resolves. The next one opens by itself."]),
  doc("blocks", "usage-overview", "Usage Overview", "What was spent, when, and by whom.", "People control the cost of agents or models.", "They need an invoice.",
    `<UsageOverview
  budget={400}
  periods={[{
    id: "7d", label: "7 days",
    spend: [{ label: "Mon", value: 38 }],
    breakdown: [{ name: "Support", runs: 412, tokens: 8_200_000, spend: 38 }],
  }]}
/>`),
  doc("blocks", "sign-in", "Sign In", "Email and password, with errors that say how to go on.", "The app has its own accounts.", "Your auth provider ships its own page.",
    `<SignIn
  forgotPasswordUrl="/reset"
  onSubmit={async (values) => {
    const result = await signIn(values);
    if (!result.ok) return "The email or password is wrong.";
  }}
/>`,
    ["Password managers and pasting work.", "Never tell whether the email exists."]),
  doc("blocks", "agent-crew", "Agent Crew", "Live roster of agents working together, with state filters, spend and stop or retry controls.", "An operator monitors several active agents and needs to interrupt or retry individuals.", "You want a spatial ambient view of the team. Use Agent Room.",
    `<AgentCrew
  title="Launch crew"
  members={members}
  onSelect={(member) => inspect(member.id)}
  onInterrupt={(member) => stopAgent(member.id)}
  onResume={(member) => retryAgent(member.id)}
/>`,
    ["Supports official AI brand logos next to each agent's model name.", "A failed stop or retry keeps the crew state intact and announces the error."]),
  doc("blocks", "change-summary", "Change Summary", "Multi-file agent patch review with expandable diffs, per-file revert and batch accept.", "An agent edited several files and a person reviews the whole patch set.", "Only one file changed. Use File Diff.",
    `<ChangeSummary
  title="Fix double tax calculation"
  author="Writer"
  files={files}
  onRevertFile={(file) => revert(file)}
  onAcceptAll={acceptPatch}
  onDiscardAll={discardPatch}
/>`,
    ["Composes File Diff for each file and totals added and removed lines automatically."]),
  // Screens
  doc("screens", "assistant-home", "Assistant Home", "A quiet start for a new conversation, with specialists, model selection and recent projects.", "You need a home for several agents.", "Use Assistant Page for a standalone prompt.",
    `<AssistantHome shell={workspace} assistant={assistant} />`),
  doc("screens", "agent-chat-screen", "Agent Chat", "Follow a team conversation while checking the sources and editing a draft beside it.", "A person works alongside an agent on a specific deliverable.", "Use Chat Screen for a single conversation without a review panel.",
    `<AgentChatScreen shell={workspace} chat={chat} agents={agents} draft={draft} />`,
    ["Change shell.current when changing threads. Each proposed reply needs a stable id."]),
  doc("screens", "voice-screen", "Voice Screen", "A voice workspace with a live turn, interruptions and a written record.", "A person needs to see past turns while talking.", "Use Voice Session for a compact call.",
    `<VoiceScreen shell={workspace} session={session} turns={turns} />`),
  doc("blocks", "connector-ring", "Connector Ring", "The apps around an agent. Connecting one ties a thread of wind to it and pulls it closer.", "People choose which apps an agent may use.", "There are dozens of apps to search. Use a list.",
    `<ConnectorRing
  agent="Support"
  connectors={[{ id: "gmail", app: "gmail", connected: false, can: "Reads threads and drafts replies" }]}
  onConnect={(connector) => signIn(connector.id)}
  onDisconnect={(connector) => revoke(connector.id)}
/>`,
    ["Update connected yourself when the sign-in ends. A rejected promise offers another try.", "Say in can what it really may do, in words people understand."]),
  doc("blocks", "day-brief", "Day Brief", "What the agents did, told as a landscape whose light follows the hour.", "Someone comes back and wants to know what happened.", "They need to search or filter. Use Runs Screen.",
    `<DayBrief
  title="While you were away"
  events={[
    { id: "1", time: "23:40", agent: "Support", title: "Closed 14 tickets" },
    { id: "2", time: "07:15", agent: "Publisher", title: "Wants to publish", status: "waiting", action: { label: "Review", onClick: review } },
  ]}
/>`,
    ["Pass times in the reader's own time zone, on a 24-hour clock. They may cross midnight.", "Show only what matters: eight events at most."]),
  doc("blocks", "odds-card", "Odds Card", "What people think will happen. Pass over the line and every number goes back to that moment; press one to say what you think.", "A team or an audience guesses together: a release date, a game, a vote.", "Real money is at stake and the law asks for more than a card.",
    `<OddsCard
  title="Will the release ship on Friday?"
  odds={[{ id: "yes", label: "Yes", chance: 78, past: lastMonth }, { id: "no", label: "No", chance: 22 }]}
  onPick={(id, points) => save(id, points)}
/>`,
    ["The past is optional. All of the lines need as many points.", "The arrows also go back in time.", "Use whenOf to say when each point was.", "Without onPick it only shows the odds."]),
  doc("blocks", "knockout-tree", "Knockout Tree", "Everyone’s way to the final. Pass over a name and its whole path lights up; go round by round and the tree folds and opens.", "A tournament, a contest between models or designs, anything where one of two goes on.", "Everyone plays everyone. Use Data Table.",
    `<KnockoutTree
  rounds={[
    { name: "Semi-finals", matches: [{ id: "s1", sides: [{ id: "a", name: "Ana", score: 3 }, { id: "b", name: "Leo", score: 1 }], winner: "a" }, …] },
    { name: "Final", matches: [{ id: "f", when: "Sunday", sides: [{ id: "a", name: "Ana" }] }] },
  ]}
/>`,
    ["It shows three rounds, two or one, as many as fit.", "Press a name to keep its path lit.", "Leave a side out while nobody knows who it is."]),
  doc("blocks", "attach-tray", "Attach Tray", "Files that fall into a tray. Bring them over and it opens; each one goes up inside its own icon, and you can look at it or hear it right there.", "People add a few files to a message, a form or an agent.", "Every file needs a review before it goes in. Use Source Import.",
    `<AttachTray
  accept="image/*,.pdf"
  onUpload={async (file, progress) => ({ url: await upload(file, progress) })}
  onChange={setFiles}
/>`,
    ["Reject with a reason people understand and the row offers to try again.", "Pictures open from their own icon, and sounds play in the row.", "What does not fit says why, by name."]),
  doc("blocks", "swap-panel", "Swap Panel", "Money for money. Figures rise one by one as you type, the two sides trade places with a turn, and it tells you when it is too much.", "People change one thing for another: currencies, credits, points.", "Only one side changes. Use Text Field.",
    `<SwapPanel
  coins={[{ id: "usd", code: "USD", name: "US dollar", icon: <Dollar />, worth: 1, have: 1840 }, …]}
  onSwap={async ({ from, to, amount }) => trade(from, to, amount)}
/>`,
    ["You bring the rates: worth is what one is worth, in the same money for all.", "It never sends more than people have.", "Reject in onSwap and nothing moves."]),
  doc("blocks", "sign-in-sheet", "Sign In Sheet", "Signing in without leaving the page. One sheet that grows and shrinks with each step, takes the code as you type it, and goes away with a push.", "People can look around first and sign in when they need to.", "The app shows nothing without an account. Use Sign In Page.",
    `<SignInSheet
  open={open}
  onOpenChange={setOpen}
  providers={[{ id: "github", name: "GitHub", logo: <AppLogo app="github" label={null} /> }]}
  onProvider={goTo}
  onEmail={sendCode}
  onCode={checkCode}
/>`,
    ["The code fills in from the message on phones that can, and from a paste anywhere.", "Reject in onCode with a reason and the figures shake and clear.", "Leave onPasskey out if you don’t have them."]),
  doc("blocks", "decision-deck", "Decision Deck", "Pending decisions as cards you can hold: push right to approve, left to refuse.", "Several small decisions wait and each takes a glance.", "A decision needs reading or comparing. Use Approval Inbox.",
    `<DecisionDeck
  decisions={[{ id: "1", agent: "Billing", title: "Refund $48.00 to Ana?", details: [{ label: "Order", value: "10482" }] }]}
  onAnswer={(id, answer) => save(id, answer)}
  onUndo={(id) => reopen(id)}
/>`,
    ["The buttons do the same as dragging, so nobody depends on the gesture.", "Keep answered decisions in the list until the page reloads, so Undo can bring them back. Pass onUndo only if it really can be undone."]),
  doc("blocks", "margin-review", "Margin Review", "Agents read along in the margin, and their ideas open inside the text, word by word.", "Agents suggest changes to something a person wrote.", "The change is code. Use File Diff.",
    `<MarginReview
  title="Release notes"
  blocks={blocks}
  suggestions={[{ id: "s1", blockId: "intro", agent: "Editor", reason: "says it in half the words.", text: "Replies are now twice as fast." }]}
  onAccept={(suggestion) => apply(suggestion)}
  onDismiss={(suggestion) => remove(suggestion.id)}
/>`,
    ["The reason continues the agent's name: \"Editor says it in half the words.\"", "Escape closes an idea without answering it."]),
  doc("blocks", "flow-canvas", "Flow Canvas", "Work drawn as kites on strings. The strings sway when a step moves, and carry the job along when it runs.", "Steps depend on each other, or several agents work at once.", "Steps go one after another and nobody edits them. Use Task Plan.",
    `<FlowCanvas
  label="Refund a damaged order"
  steps={steps}
  links={[{ from: "mail", to: "read" }, { from: "read", to: "refund", label: "Under $50" }]}
  onMove={(id, place) => move(id, place)}
  onLink={(from, to) => link(from, to)}
/>`,
    ["Give a step the status running after the one before it succeeds, and the job travels along the string.", "Arrow keys move a step, with Shift for longer moves. The small sail at its end connects it, also with the keyboard.", "Pinch or hold Ctrl with the wheel to zoom. It fits everything in view until someone moves it.", "ask hangs a question from a step, for an agent that is stuck."]),
  doc("blocks", "crew-sidebar", "Crew Sidebar", "The side of an app where agents work all day. Put one to sleep with a switch, and read the day in the grass.", "People watch over a few agents that run by themselves.", "Agents are only one part of the app. Use App Shell.",
    `<CrewSidebar
  workspace={{ name: "Acme" }}
  nav={nav}
  current={current}
  onNavigate={open}
  agents={[{ id: "support", name: "Support", note: "215 replies today", apps: ["gmail", "stripe"], on: true, status: "running" }]}
  onToggle={toggle}
  hours={hours}
/>`,
    ["Each blade of grass is one hour, and a red one had failures. Arrow keys read them."]),
  doc("blocks", "server-panel", "Server Panel", "Every MCP server of an agent, what each tool may do and what it did last.", "People connect servers and need to decide what runs alone.", "They choose from a catalog of apps. Use Integrations Screen.",
    `<ServerPanel
  servers={servers}
  onToggle={(id, on) => save(id, { on })}
  onAccess={(id, tool, access) => setAccess(id, tool, access)}
  onReconnect={signIn}
  onAdd={addServer}
/>`,
    ["Every tool has three answers: go ahead, ask first or never. Enforce them on your server too.", "A server whose sign in ran out says so in its row, with the button that fixes it."]),
  doc("blocks", "model-compare", "Model Compare", "One question answered by several models, side by side. Point at an idea and see who else had it.", "People choose a model or want a second opinion.", "Only one answer matters. Use Agent Chat.",
    `<ModelCompare
  question="Should we raise the price?"
  answers={[{ id: "claude", name: "Claude", logo: <AiLogo brand="claude" size={18} label={null} />, points }]}
  onContinue={openChat}
  onAsk={askAll}
/>`,
    ["Points with the same topic light up together, with the pointer or the keyboard.", "“Only what differs” hides what they all agree on."]),
  doc("blocks", "person-record", "Person Record", "All you know about a customer: who they are, how often you talk and what you promised.", "Sales or support open one person at a time.", "They compare many people. Use a table.",
    `<PersonRecord
  name="Marta Quispe"
  role="Head of operations at Andina Café"
  summary={summary}
  facts={facts}
  onEdit={saveFact}
  contact={[{ month: "January", count: 4 }]}
  events={events}
  tasks={tasks}
  onTask={finish}
  notes={notes}
  onNotes={setNotes}
  onWrite={write}
/>`,
    ["Facts are corrected in their place: Enter saves and Escape leaves it as it was."]),
  doc("blocks", "inbox-panes", "Inbox Panes", "A mailbox in three sheets: the places, the messages and the one you are reading.", "People answer mail or tickets for a good part of the day.", "Agents wait for a decision. Use Approval Inbox.",
    `<InboxPanes
  mails={mails}
  labels={[{ id: "clients", name: "Clients", color: "#c4822a" }]}
  onArchive={archive}
  onStar={star}
  onReply={send}
/>`,
    ["J and K move, E archives, S keeps with a star, R answers and / searches.", "On narrow screens it shows one sheet at a time."]),
  doc("blocks", "talk-rooms", "Talk Rooms", "Messages between people and groups, with photos in a pile that opens like a hand of cards.", "People talk with each other in your app.", "They talk with an agent. Use Agent Chat.",
    `<TalkRooms
  rooms={rooms}
  onSend={send}
  onOpen={markAsRead}
/>`,
    ["Leave from out of a message to show it as yours.", "If onSend rejects, the text goes back to the field.", "On narrow screens the talk slides over the list."]),
  doc("blocks", "welcome-steps", "Welcome Steps", "The first questions of an app, on a departure board that turns its letters as people choose.", "A few answers change what people see first.", "You can guess the answers, or ask later.",
    `<WelcomeSteps
  steps={[{ id: "role", row: "You are", title: "What do you do most days?", options: [{ id: "build", label: "I build things", short: "Builder" }] }]}
  onDone={save}
/>`,
    ["The board is decoration. Screen readers get the questions and the answers.", "A word on the board has up to ten letters. Use short for longer ones.", "With reduced motion the letters change without turning."]),
  doc("blocks", "date-range", "Date Range", "Two dates in one gesture. Press a day and pull, and a ribbon unrolls week by week.", "People look at a period: reports, invoices, bookings.", "They need one date. Use a native date input.",
    `<DateRange
  value={{ from: "2026-12-19", to: "2026-12-26" }}
  today="2026-12-26"
  onApply={setPeriod}
/>`,
    ["Pull, press twice or type the dates. Pull an end to change only that one.", "Arrows move by day and week, Page Up and Page Down by month, and Enter chooses.", "Dates are plain text, YYYY-MM-DD, so no time zone moves them.", "On narrow screens it shows one month."]),
  doc("blocks", "reading-rail", "Reading Rail", "The contents of a long text as lines in the margin. Each one is as long as its part and fills as you read.", "A page has four parts or more.", "Everything fits in one screen.",
    `<ReadingRail sections={[{ id: "why", label: "Why we moved" }, { id: "cost", label: "What it cost" }]} />`,
    ["Give each heading the id of its section.", "Names appear with the pointer or the keyboard. On touch screens they are always there.", "Pass within when something other than the window scrolls."]),
  doc("blocks", "logo-breeze", "Logo Breeze", "Logos pegged on a string that the wind carries. Drag it, throw it, or stop it with the pointer.", "You have more logos than fit in a row.", "There are fewer than eight. Put them in a row.",
    `<LogoBreeze label="Apps it works with" items={[{ name: "Slack", logo: <AppLogo app="slack" size={22} label={null} /> }]} />`,
    ["With reduced motion the logos stand still in rows, and all of them can be read.", "It stops while it is out of view."]),
  // Navbars
  doc("navbars", "mega-nav", "Mega Nav", "The bar of a big shop. One sheet comes down for all of it, changes size as you go along, and its lines fall in one after another.", "A public site with many places to go, in clear groups.", "There are fewer than eight links. Use Site Header.",
    `<MegaNav
  brand={<Logo />}
  items={[{ label: "Boats", href: "/boats", groups: [{ title: "Explore", links: [{ label: "Coast 12", href: "/boats/coast-12" }] }] }]}
  actions={<SearchButton />}
/>`,
    ["The first group is the big one, and it starts with a link to all of it.", "On narrow places it becomes a whole page, one level at a time.", "The arrow down goes into the sheet, and Escape comes back."]),
  doc("navbars", "chapter-nav", "Chapter Nav", "A shelf with every product drawn, and under it the bar of the one you are reading. The shelf stays behind, the bar comes with you and shows the price.", "One product has its own long page among several.", "You have one product. Use Quiet Nav.",
    `<ChapterNav
  title="Deck 2"
  chapters={[{ name: "Deck 2", href: "/deck", art: <DeckDrawing />, note: "New" }]}
  links={[{ label: "Sound", href: "#sound" }]}
  price="From $640"
  action={{ label: "Buy", href: "/buy" }}
/>`,
    ["Links with #id follow the reading by themselves.", "A hairline under the bar shows how far you are."]),
  doc("navbars", "quiet-nav", "Quiet Nav", "A dark bar that says little. Its sheet hangs from the end, keeps its groups in a tray, and what you are not looking at steps back.", "A tool for people who work in it all day.", "Your page is light and playful. Use Nav Sheet.",
    `<QuietNav
  brand={<Logo />}
  items={[{ label: "Product", groups: [{ title: "Plan", links: [{ label: "Briefs", text: "What has to be true", href: "/briefs" }] }] }, { label: "Pricing", href: "/pricing" }]}
  actions={<><a href="/login">Log in</a><a href="/start">Sign up</a></>}
/>`,
    ["Arrows go along the names, Arrow Down goes into the sheet and Escape comes back. On a phone it folds into a page with parts that open.", "foot puts one line of news under the tray."]),
  doc("navbars", "ledger-nav", "Ledger Nav", "A bar that lies flat on the page and stands up as a card when you open it. Bar and sheet are one paper, ruled in columns.", "You have many products and each needs a line that explains it.", "You have fewer than eight links in total.",
    `<LedgerNav
  brand={<Logo />}
  items={[{ label: "Product", groups: [{ title: "Plan", links: [{ label: "Briefs", text: "What has to be true", href: "/briefs" }] }] }, { label: "Pricing", href: "/pricing" }]}
  actions={<><a href="/login">Log in</a><a href="/start">Sign up</a></>}
/>`,
    ["Arrows go along the names, Arrow Down goes into the sheet and Escape comes back. On a phone it folds into a page with parts that open.", "aside keeps its own column, for an event or a story."]),
  doc("navbars", "glass-nav", "Glass Nav", "A pane of dark glass that floats over the page. Its edge catches the light of the pointer, and it leaves while you read.", "The first screen is a picture and the bar should not cut it.", "People need the bar at all times. Set hide to false.",
    `<GlassNav
  brand={<Logo />}
  items={[{ label: "Product", groups: [{ title: "Plan", links: [{ label: "Briefs", text: "What has to be true", href: "/briefs" }] }] }, { label: "Pricing", href: "/pricing" }]}
  actions={<><a href="/login">Log in</a><a href="/start">Sign up</a></>}
/>`,
    ["Arrows go along the names, Arrow Down goes into the sheet and Escape comes back. On a phone it folds into a page with parts that open.", "It comes back as soon as the page goes up, and never leaves while something in it has the focus."]),
  doc("navbars", "curtain-nav", "Curtain Nav", "A curtain of big words over a dimmed page. The word you are on stays and says what it is, and the others wait.", "Your products have short names people should remember.", "Every link needs its explanation at sight. Use Ledger Nav.",
    `<CurtainNav
  brand={<Logo />}
  items={[{ label: "Product", groups: [{ title: "Plan", links: [{ label: "Briefs", text: "What has to be true", href: "/briefs" }] }] }, { label: "Pricing", href: "/pricing" }]}
  actions={<><a href="/login">Log in</a><a href="/start">Sign up</a></>}
/>`,
    ["Arrows go along the names, Arrow Down goes into the sheet and Escape comes back. On a phone it folds into a page with parts that open."]),
  doc("navbars", "tuck-nav", "Tuck Nav", "The two lines of an app. When the page moves the first one leaves, and the logo comes down to stand beside the tabs.", "An app with teams, projects and a row of places inside each one.", "It is a public page. Use any of the others.",
    `<TuckNav
  brand={<Logo />}
  trail={[{ label: "Project", places: [{ id: "shop", name: "storefront" }], value: "shop" }]}
  tabs={[{ id: "over", label: "Overview" }, { id: "traces", label: "Traces", count: 3 }]}
  value={tab}
  onChange={setTab}
/>`,
    ["The logo follows the scroll itself, so it never jumps.", "Each step of the way opens a list you can search with the keyboard."]),
  doc("navbars", "journey-nav", "Journey Nav", "A search that is the whole bar. Scroll and it folds into a capsule, press it and it opens again where you pressed.", "People arrive to look for something with a place, a date and a number.", "The search is one box. Use Command Menu.",
    `<JourneyNav
  brand={<Logo />}
  kinds={[{ id: "cabins", label: "Cabins", art: <Cabin /> }]}
  fields={[{ id: "where", label: "Where", hint: "A lake, a bay", options: [{ label: "Puerto Fuy", text: "Under the pines" }] }]}
  short={["Anywhere"]}
  onSearch={(asked, kind) => search(asked, kind)}
/>`,
    ["Choosing takes you to the next field by itself.", "Counters put their total into words: 2 adults, 1 dog."]),
  doc("navbars", "nav-sheet", "Nav Sheet", "The sheet all the others are made with. It slides from one name to the next and takes the size of what it holds.", "You want your own look over a menu that already works.", "One of the others already looks like you.",
    `<NavSheet
  brand={<Logo />}
  items={[{ label: "Product", groups: [{ title: "Plan", links: [{ label: "Briefs", text: "What has to be true", href: "/briefs" }] }] }, { label: "Pricing", href: "/pricing" }]}
  actions={<><a href="/login">Log in</a><a href="/start">Sign up</a></>}
  align="item"
/>`,
    ["Arrows go along the names, Arrow Down goes into the sheet and Escape comes back. On a phone it folds into a page with parts that open.", "useNavScroll tells you how far the page has gone, and finds what scrolls by itself.", "Change its colors with the --_ variables of .bora-navsheet."]),
  doc("sidebars", "rail-sidebar", "Rail Sidebar", "A strip of places that never leaves and, beside it, everything in the one you are in. Dark, dense and quick to fold.", "A tool with teams, projects and many views, used all day.", "There are fewer than ten places. Use Chat Sidebar.",
    `<RailSidebar
  brand={<Logo />}
  places={[{ id: "home", label: "Home", icon: <Home /> }, { id: "inbox", label: "Inbox", icon: <Inbox />, news: true }]}
  place={place}
  onPlace={setPlace}
  title="Home"
  sections={[{ title: "Favorites", items: [{ id: "receipts", label: "Offline receipts", icon: <Cube /> }] }]}
  value={view}
  onChange={setView}
>
  <Page />
</RailSidebar>`,
    ["Any item with items inside folds like a section does.", "With the side folded, resting on the strip brings it over the page for a look."]),
  doc("sidebars", "page-sidebar", "Page Sidebar", "Pages inside pages. The icon of a page turns into its arrow when you come near, and a new one starts with its name under your hands.", "People write and organize their own pages.", "The places are fixed. Use Drill Sidebar.",
    `<PageSidebar
  name="Osprey Studio"
  mark={<Logo />}
  shelves={[{ title: "Shared", pages: [{ id: "hand", name: "Handbook", icon: "📗", pages: [{ id: "first", name: "Your first week" }] }] }]}
  value={page}
  onChange={(next) => setPage(next.id)}
  onEdit={save}
>
  <Page />
</PageSidebar>`,
    ["Arrows go up and down the pages, Right opens one and Left closes it. F2 or two clicks change a name.", "Every page can have pages: the plus adds one inside and opens it."]),
  doc("sidebars", "chat-sidebar", "Chat Sidebar", "The side of a chat. It folds into a strip where the logo turns into the way back, and every conversation can be renamed, pinned or removed.", "An assistant that keeps its conversations.", "The chats belong to many people. Use Channel Sidebar.",
    `<ChatSidebar
  brand={<Logo />}
  start={{ label: "New chat", icon: <Pen />, onPress: start }}
  chats={[{ id: "plan", title: "Plan a week in Patagonia", when: "Today" }]}
  value={chat}
  onChange={setChat}
  onEdit={save}
  account={{ name: "Leo Vidal", picture: <Avatar /> }}
>
  <Conversation />
</ChatSidebar>`,
    ["A deleted chat can be brought back for six seconds.", "Pinned chats go to the top and return to their day when you let them go."]),
  doc("sidebars", "channel-sidebar", "Channel Sidebar", "The rooms of a team. What you have not read is bold, what called you wears a number, and when something waits out of sight a button takes you there.", "Many people talk in many rooms.", "It is one person and an assistant. Use Chat Sidebar.",
    `<ChannelSidebar
  name="Pampa Coffee"
  brand={<Logo />}
  places={[{ id: "home", label: "Home", icon: <Home /> }]}
  place="home"
  onPlace={setPlace}
  shelves={[{ title: "Channels", rooms: [{ id: "roasting", name: "roasting", unread: true }, { id: "launch", name: "launch", mentions: 3 }] }]}
  value={room}
  onChange={setRoom}
>
  <Messages />
</ChannelSidebar>`,
    ["Fold a shelf and what you have not read stays out, so nothing is missed.", "A room with a picture is a person, with a dot that says if they are there."]),
  doc("sidebars", "drill-sidebar", "Drill Sidebar", "A long list of places, one level at a time. A line with more inside slides you in, and the search looks through every level at once.", "A console or documentation with dozens of pages in clear groups.", "People need to see two levels at the same time. Use Rail Sidebar.",
    `<DrillSidebar
  brand={<Logo />}
  groups={[{ title: "Build", items: [{ id: "database", label: "Database", icon: <Table />, groups: [{ items: [{ id: "tables", label: "Tables" }] }] }] }]}
  value={page}
  onChange={setPage}
>
  <Page />
</DrillSidebar>`,
    ["Going back puts you on the line you came from. Escape does the same.", "It starts open at the level of its value.", "Enter takes the first result of the search."]),
  doc("sidebars", "space-sidebar", "Space Sidebar", "Tabs that stand on their side, in spaces with a color each. Swipe the list and the next space comes with its color, while your favorites stay where they are.", "People keep many things open and change between parts of their life.", "The places are always the same. Use Rail Sidebar.",
    `<SpaceSidebar
  favorites={[{ id: "mail", title: "Mail", icon: <Mail />, address: "mail.example.com" }]}
  spaces={[{ id: "work", name: "Work", icon: <Folder />, color: "#cfdbd3", dark: "#27352d", pinned: [], today: [] }]}
  value={tab}
  onChange={(next) => setTab(next.id)}
>
  <View />
</SpaceSidebar>`,
    ["The spaces follow a trackpad or a finger, with no code of yours.", "Close the tab you are on and the next one opens."]),
  doc("sidebars", "side-frame", "Side Frame", "The side all the others are made with. Drag its edge, fold it, and rest the pointer where it was to look inside without opening it.", "You have your own list and want it to behave like a real app.", "One of the others already looks like you.",
    `<SideFrame side={<Files />} width={244}>
  <SideToggle />
  <Page />
</SideFrame>`,
    ["Command or Control and the backslash fold it, when the pointer or the focus is inside.", "The edge is a separator you can move with the arrows. Two clicks return it to its first width.", "Under 720 pixels it becomes a drawer over the page, and choosing a place closes it.", "useSideFrame tells you if it is open, from anywhere inside."]),
  doc("blocks", "app-shell", "App Shell", "The frame of an app: a sidebar where agents live beside the places, a sheet for the page and another for its details.", "Several pages share navigation and agents.", "The product is one page.",
    `<AppShell
  workspace={{ name: "Acme", logo: <Logo /> }}
  nav={[{ id: "home", label: "Home" }, { id: "inbox", label: "Inbox", count: 3 }]}
  groups={[{ label: "Agents", items: [{ id: "writer", label: "Writer", agent: "Writer", status: "running" }] }]}
  current={page}
  onNavigate={setPage}
  title="Inbox"
  panel={<Details />}
>
  <Inbox />
</AppShell>`,
    ["The sidebar becomes a drawer on narrow screens, and the panel moves under the page.", "Its layout depends on the space it gets, not on the window."]),
  doc("blocks", "feature-mosaic", "Feature Mosaic", "What a product does in six tiles, and each tile holds a scene you can touch instead of an icon.", "Your landing page explains several features at once.", "One feature carries the page. Give it the whole width.",
    `<FeatureMosaic
  title="Every paper of a shipment, in one drawer"
  cells={[{ title: "Find", text: "Write the port and its folder comes up.", art: <IllustrationDrawer title="Shipments" folders={folders} /> }]}
/>`,
    ["The wide tile changes sides on every row, and on a phone they become one column.", "The art can be any piece, not only an illustration."]),
  doc("blocks", "desk-frame", "Desk Frame", "The frame of a dense app: places on the left, one clear sheet for the work, and a single color.", "Your app has many places and each one is full of data.", "It is a conversation. Use App Shell.",
    `<DeskFrame
  brand={{ name: "Heron", logo: <Logo /> }}
  accent="#2f6f78"
  nav={[{ id: "rooms", label: "Rooms", icon: "building", count: 5 }]}
  current={place}
  onNavigate={setPlace}
  person={{ name: "Ada Lindqvist", role: "Office" }}
  title="Rooms"
>
  {children}
</DeskFrame>`,
    ["The accent only marks what matters: the open place, the meter and the data of the page.", "In a narrow place the sidebar becomes a row of tabs.", "Set tone to keep it light or dark whatever the page does."]),
  doc("screens", "collect-screen", "Collect Screen", "Who owes you, how the weeks look, and the reminder already written.", "People chase invoices and want to know who to write to first.", "You only need the total. Use Rolling Number.",
    `<CollectScreen
  frame={frame}
  weeks={weeks}
  now={10}
  goal={82000}
  figures={figures}
  invoices={invoices}
  onSend={(invoice, text) => remind(invoice, text)}
/>`,
    ["Point at a week, or reach it with Tab, to read its total.", "Each tone keeps its own edits, and a sent reminder can’t go out twice."]),
  doc("screens", "free-time-screen", "Free Time Screen", "When everybody can. Take people in and out, and the week lights up where there is room.", "A few busy people have to find one time to meet.", "Only one calendar matters. Show that day.",
    `<FreeTimeScreen
  frame={frame}
  topic="Kitchen launch review"
  people={[{ id: "ada", name: "Ada Lindqvist", busy: [[0, 9, 10.5]] }]}
  days={["Mon 14", "Tue 15"]}
  onBook={(day, hour, minutes, people) => invite(day, hour, minutes, people)}
/>`,
    ["It is worked out from each calendar, for the whole length of the meeting.", "Arrow keys walk the week; Enter picks a time.", "When nobody fits, it says who would be left out."]),
  doc("screens", "rollout-screen", "Rollout Screen", "One line decides which releases go on. Drag it across every build you shipped.", "You release to a few people first and stop when something breaks.", "You only want to say that things work. Use Status Page.",
    `<RolloutScreen
  frame={frame}
  builds={[{ platform: "iOS", rates: [99.71, 99.84] }]}
  releases={releases}
  stages={["Team", "5%", "25%", "50%", "Everybody"]}
  gate={gate}
  onGate={setGate}
  figures={figures}
  onRollBack={(release) => rollBack(release)}
/>`,
    ["The gate is a slider: arrow keys move it by 0.05 points and Page Up by 0.25.", "What is held is worked out from the gate, so the table, the count and the panel always agree."]),
  doc("screens", "usage-profile-screen", "Usage Profile Screen", "A year with your agents, by day, by week or all together, and who did the work.", "People want to see their own use of agents and models.", "You need the limits of a team. Use Usage Overview.",
    `<UsageProfileScreen
  frame={frame}
  person={{ name: "Rafael Prado", handle: "@rafa" }}
  days={tokensByDay}
  until="2026-12-14"
  periods={periods}
/>`,
    ["The ring around the portrait is made from the last 120 days.", "Shades go by rank, so one huge day doesn’t turn the rest of the year gray."]),
  doc("screens", "launch-plan-screen", "Launch Plan Screen", "A launch as a railway. Steps are stations, agents ride the track and every arrival opens the next stretch.", "Steps depend on each other and coding agents do the work.", "Tasks don’t wait for each other. Use Task Plan.",
    `<LaunchPlanScreen
  frame={frame}
  steps={[{ id: "S-44", title: "Undo a bad update", about: "One button back.", repo: "harbor-api", branch: "feat/undo", needs: ["S-42"] }]}
  agents={[{ brand: "codex", name: "Codex" }]}
  log={log}
  onLaunch={(step, agent) => run(step, agent)}
/>`,
    ["The track draws itself from needs, so nobody places anything by hand.", "Drag an agent onto an open station, or pick both and press Send.", "If onLaunch fails, the station opens again."]),
  doc("screens", "team-screen", "Team Screen", "The house of a team: its name, who has a key and how good the lock is.", "Admins manage people, roles and sign-in rules in one place.", "You configure one agent. Use Settings Screen.",
    `<TeamScreen
  frame={frame}
  settings={{ name: "Lodge Studio", address: "lodge-studio", region: "eu", rules: ["passkeys"] }}
  domain=".lodge.app"
  regions={regions}
  rules={rules}
  roles={roles}
  members={members}
  onSave={(settings) => save(settings)}
  onInvite={(mail) => invite(mail)}
/>`,
    ["Every change is a draft. The bar at the bottom says which ones, and Go back undoes them all.", "The choice of role says what each one can do, and works with the arrow keys."]),
  doc("screens", "tickets-screen", "Tickets Screen", "Everything people wrote, from everywhere, on one board where each ticket burns a fuse.", "A small team answers mail, WhatsApp, Slack and Instagram together.", "An agent answers alone and you only review. Use Mail Screen.",
    `<TicketsScreen
  frame={frame}
  columns={[{ id: "new", label: "New", empty: "Nobody is waiting" }]}
  tickets={tickets}
  answered="theirs"
  onMove={(ticket, column) => move(ticket, column)}
  onAnswer={(ticket, text) => reply(ticket, text)}
/>`,
    ["Drag with a mouse, press Alt with an arrow, or use the menu of the open ticket, which also works by touch.", "The fuse turns to fire when less than a quarter of the time is left."]),
  doc("screens", "agent-ops-screen", "Agent Ops Screen", "A shift of agents counted in beads: what went well stacks up, what failed hangs below.", "Someone watches several agents in production and has to fix what fails.", "You want to follow one run. Use Agent Run.",
    `<AgentOpsScreen
  frame={frame}
  hours={hours}
  measures={[{ id: "runs", label: "Runs", values: runs, bad: failed, note: "18% more than yesterday" }]}
  agents={agents}
  reasons={reasons}
  feed={feed}
  onFix={(reason) => fix(reason)}
/>`,
    ["Each number is a tab that opens its own hours.", "Point at an hour and the number above turns into that hour."]),
  doc("screens", "reach-screen", "Reach Screen", "Where the time people give you goes, and what comes back. Turn the bands from minutes into money.", "A creator or a brand publishes on several apps and earns differently on each.", "There is a single channel. Use Line Chart.",
    `<ReachScreen
  frame={frame}
  flows={[{ format: "Field notes", app: "instagram", minutes: 331700, earned: 1824 }]}
  pieces={pieces}
  onTell={(app) => addMoney(app)}
/>`,
    ["Leave earned out when an app doesn’t say it: the band is hatched and never counts as zero.", "The advice is worked out from your numbers."]),
  doc("screens", "mission-screen", "Mission Screen", "Every agent on the same clock. Pull it back and the day undoes itself.", "Several agents work in parallel and hand results to each other.", "There is one agent. Use Run Replay.",
    `<MissionScreen
  shell={shell}
  title="Today"
  lanes={lanes}
  hours={[8, 18]}
  now={13.2}
  taskActions={(task) => task.status === "waiting" && <Button onClick={() => approve(task.id)}>Approve</Button>}
/>`,
    ["Hours are decimals, so 9.5 is half past nine.", "The clock is a range input: arrow keys move it minute by minute."]),
  doc("screens", "apps-screen", "Apps Screen", "The directory of apps, and threads that show which agent touches which one.", "People connect the tools their agents use.", "There is one agent with a few apps. Use Connector Ring.",
    `<AppsScreen
  shell={shell}
  apps={apps}
  onConnect={(app) => signInTo(app.app)}
  onManage={(app) => openPermissions(app.app)}
/>`,
    ["An app counts as connected when at least one agent uses it."]),
  doc("screens", "mail-screen", "Mail Screen", "A mailbox somebody already went through: what needs you, what is written, what is done.", "An agent reads mail before a person does.", "Nobody reviews the answers before they leave.",
    `<MailScreen
  shell={shell}
  agent="Support"
  mails={mails}
  onSend={(id, text) => reply(id, text)}
  onDone={(id) => archive(id)}
/>`,
    ["If onSend rejects, the message and its text stay open.", "The note continues the agent's name: \"Support found the invoice in Stripe.\""]),
  doc("screens", "live-screen", "Live Screen", "Watch an agent use a browser. Its creature is the pointer, and it steps aside when you take over.", "An agent works on websites and someone may need to step in.", "It calls APIs. Use Tool Call or Agent Run.",
    `<LiveScreen
  shell={shell}
  title="Billing is in a browser"
  agent="Billing"
  goal="Bring the two missing invoices"
  steps={steps}
  step={step}
  url="portal.example.com/invoices"
  driving={driving}
  onDrivingChange={setDriving}
>
  <BrowserStream />
</LiveScreen>`,
    ["The page ignores clicks until the person takes over."]),
  doc("screens", "workbench-screen", "Workbench Screen", "Talk on one side, watch it happen on the other. The edge between them moves.", "A conversation changes something people want to see: a flow, a page, a team at work.", "The answers are only text. Use Agent Chat Screen.",
    `<WorkbenchScreen
  shell={shell}
  chat={chat}
  stageLabel="Agents"
  stageNote="2 of 4 done"
  stage={<FlowCanvas label="The team" steps={steps} links={links} />}
/>`,
    ["On a phone both sides become tabs. Set waiting to call people back to the chat.", "Arrow keys move the edge between the two sides."]),
  doc("screens", "flow-screen", "Flow Screen", "Build a flow with your hands: take a piece, let it go on the canvas and tie it to the next.", "People build and test automations themselves.", "They describe it and the agent builds it. Use Workbench Screen.",
    `<FlowScreen
  shell={shell}
  pieces={[{ label: "Agents", items: [{ id: "writer", label: "Writer", hint: "Drafts anything with words", agent: "Writer" }] }]}
  onAdd={(piece, place) => add(piece, place)}
  flow={{ label: "Refunds", steps, links, onMove: move, onLink: link, selected, onSelect: select }}
  settings={selected && <StepSettings id={selected} />}
/>`,
    ["Pieces can be dragged, or added with a click after the selected step."]),
  doc("screens", "analyst-screen", "Analyst Screen", "Ask about the numbers and keep the answers worth showing. The report writes itself beside the chat.", "People explore data by asking and then have to tell someone.", "They look at the same numbers every day. Use Usage Overview.",
    `<AnalystScreen
  shell={shell}
  chat={{ messages, onSend }}
  kept={kept}
  onKeep={setKept}
  share={<Button size="sm">Send it</Button>}
/>`,
    ["Charts are message parts: { type: \"view\", id, title, node }. Only views with a title can be kept."]),
  doc("screens", "files-screen", "Files Screen", "Everything people and agents have made, told by day and by who touched it last.", "Agents write files next to people.", "Files are only context for one answer. Use Source Import.",
    `<FilesScreen
  shell={shell}
  folders={folders}
  files={files}
  onOpenFolder={openFolder}
  onOpenFile={openFile}
  onNewFolder={newFolder}
  onUpload={upload}
/>`,
    ["Files can be dropped anywhere on the page.", "Pass a preview to show the real first page. Without it each kind of file draws its own."]),
  doc("screens", "hatch-screen", "Hatch Screen", "Setting up an assistant feels like raising one. It hatches from what it reads, finds its voice and opens its eyes.", "Someone creates the assistant of their company for the first time.", "They already have agents and add another. Use Create Agent Screen.",
    `<HatchScreen
  brand="Acme"
  onLearn={(site) => crawl(site)}
  tones={[{ id: "warm", label: "Warm, like a neighbor", sample: "Of course! You have 30 days." }]}
  onAsk={(question, agent) => answer(question, agent)}
  onFinish={(agent) => save(agent)}
/>`,
    ["onLearn resolves with how many pages it read, and rejects when the site doesn’t open.", "Write every tone as the same answer said in another way, so people hear only the voice change.", "It contains the h1 of the page."]),
  doc("screens", "setup-screen", "Setup Screen", "The first minutes in an app, walked together. Every step climbs a bit more of the hill, and the view opens at the top.", "New people need a few things ready before the app is useful.", "There is one thing to fill in. Ask for it when it is needed.",
    `<SetupScreen
  title="Two minutes to the top"
  at={at}
  onMove={setAt}
  steps={[{ id: "apps", label: "Your apps", title: "What may your agents open?", description: "They only read.", content: <Apps />, ready: apps.length > 0 }]}
  arrival={<a href="/today">Go to Today</a>}
/>`,
    ["Set ready to false to hold the Continue button, and optional to offer Later.", "The flags take people back to steps they have finished."]),
  doc("screens", "home-screen", "Home Screen", "The first page of the day: what happened, what needs you, and room to ask for more.", "It is the landing page of an app where agents work for someone.", "The product is a single chat. Use Chat Screen.",
    `<HomeScreen
  greeting="Good morning, Ana"
  agents={agents}
  brief={{ title: "While you were away", events }}
  decisions={decisions}
  onAnswer={answer}
  onAsk={({ text }) => start(text)}
/>`),
  doc("screens", "create-agent-screen", "Create Agent Screen", "Bringing an agent to life: it watches you while you decide who it is.", "Someone creates or personalizes an agent.", "They change limits of an existing one. Use Settings Screen.",
    `<CreateAgentScreen
  levels={levels}
  onCreate={(agent) => createAgent(agent)}
  next={(agent) => <a href="/chat">Say hello to {agent.name}</a>}
/>`,
    ["If onCreate rejects, everything typed stays."]),
  doc("screens", "memory-screen", "Memory Screen", "Inspect the passage an agent retrieved and control which documents it can use next.", "An agent answers questions from a private collection.", "You only need to cite the answer. Use Sources.",
    `<MemoryScreen
  agent={agent.name}
  sources={sources}
  onAccessChange={setRetrievalAccess}
  onImport={indexDocuments}
/>`,
    ["Each source carries id, name, enabled and an optional lastMatch with question and passage.", "Enforce permissions on the server. Only include excerpts this viewer may read.", "Key the screen by agent id when switching agents."]),

  doc("screens", "chat-screen", "Chat Screen", "A full chat app: history on the side, conversation in the middle, a drawer on phones.", "The assistant is the product, or a page of it.", "The chat is part of another page. Use Agent Chat.",
    `<div style={{ height: "100dvh" }}>
  <ChatScreen
    brand="Acme"
    threads={threads}
    threadId={id}
    onThreadChange={open}
    onNewThread={create}
    messages={messages}
    onSend={send}
  />
</div>`,
    ["Accepts every prop of Agent Chat."]),
  doc("screens", "settings-screen", "Settings Screen", "Name, limits and permissions of an agent, with saving and deletion done right.", "People configure an agent.", "There are one or two settings. Put them where they apply.",
    `<SettingsScreen
  value={{ name: "Support", dailyLimit: 25, approvals: { email: true } }}
  rules={[{ id: "email", label: "Sending email" }]}
  onSave={save}
  onDelete={remove}
/>`,
    ["A failed save keeps the changes on screen."]),
  doc("screens", "runs-screen", "Runs Screen", "Master-detail workbench for searching, filtering and inspecting live and past agent runs.", "People supervise many runs across agents and inspect traces, plans and context.", "You are only showing one run inside another page. Use Agent Run.",
    `<div style={{ height: "100dvh" }}>
  <RunsScreen
    runs={runs}
    onStopRun={stopRun}
    onRetryRun={retryRun}
  />
</div>`,
    ["Collapses the run rail into a native modal drawer on narrow screens.", "Pass renderExtra to attach checkpoints or token flow below the selected run."]),
  doc("screens", "approvals-screen", "Approvals Screen", "Human-in-the-loop operations screen with live approval queue, decision history and guardrail rules.", "A team manages sign-offs across multiple agents and tunes what needs approval.", "There is only an inbox with no history or policy rules. Use Approval Inbox.",
    `<ApprovalsScreen
  requests={requests}
  history={history}
  rules={rules}
  onApprove={approve}
  onDeny={deny}
  onToggleRule={toggleRule}
/>`,
    ["Separates pending actions, searchable decision history and guardrail switches cleanly."]),
  // Pages
  doc("pages", "assistant-page", "Assistant Page", "Choose a specialist, switch models and start with a prompt or a connected app.", "Your product starts with an open question.", "Use Assistant Home if people also need project navigation.",
    `<AssistantPage
  heading="What’s on your desk?"
  team={{ agents, value: agentId, onChange: setAgentId }}
  composer={{ onSend: send }}
  suggestions={shortcuts}
/>`),
  doc("pages", "launch-page", "Launch Page", "A product page that lasts one night. It starts under the moon, and scrolling takes you to the morning with the work done.", "Presenting an AI product to new people.", "They already use it. Use Home Screen.",
    `<LaunchPage
  brand="Acme"
  headline={["Meet the", { character: "crest", hue: "teal" }, "team that never sleeps"]}
  description="Agents for support, billing and research."
  action={<a href="/start">Start free</a>}
  stories={[
    { time: "22:30", title: "You leave them the keys", text: "Connect an app before bed.", agent: { character: "drop", hue: "teal" }, demo: <ConnectorRing {...apps} /> },
    { time: "06:40", title: "Wake up to finished work", text: "Read the night in a minute.", agent: { character: "puff", hue: "blue" }, demo: <DayBrief {...night} /> },
  ]}
  closing="Good morning. It’s done."
/>`,
    ["It contains the h1 of the page.", "Put working pieces of the product in each demo, not pictures of it.", "The sky, the clock and the messenger follow the scroll. With reduced motion the page stays still and complete."]),
  doc("pages", "pricing-page", "Pricing Page", "Prices by the work people hand over. Moving the amount wakes the agents who would do it.", "What people pay depends on how much they use.", "There is one price. Say it in a sentence.",
    `<PricingPage
  title="Pay for work, not for seats"
  description="You only pay for what the agents finish."
  unit="jobs"
  amounts={[100, 250, 1000, 2500, 5000, 10000, 20000, 30000]}
  picture={(amount) => "About " + Math.round(amount / 30) + " emails a day"}
  plans={plans}
/>`,
    ["It contains the h1 of the page.", "It marks the smallest plan whose limit covers the amount. Arrow keys move the amount too."]),
  doc("pages", "changelog-page", "Changelog Page", "What changed, told by who shipped it, with a bookmark where the reader left off.", "People come back to see what is new.", "It is one announcement. Use a toast or a post.",
    `<ChangelogPage title="New in Acme" releases={releases} lastSeenId={visitor.lastRelease} />`,
    ["It contains the h1 of the page.", "Save the id of the first release when someone visits, and pass it as lastSeenId the next time.", "Put a working piece of the change in demo, not a picture of it."]),
  doc("pages", "blueprint-page", "Blueprint Page", "The first steps as a drawing of a plane. Each one adds a part, and the last one lets it fly.", "New people have a few things to do before the product works.", "There are more than six steps. Use Onboarding.",
    `<BlueprintPage
  title="Six small steps, and it flies"
  steps={[{ id: "mail", title: "Connect your email", logo: <AppLogo app="gmail" size={22} label={null} /> }]}
  done={done}
  onDoneChange={setDone}
  pilot={<AgentMark name="Pilot" size={60} label={null} />}
  onLaunch={openWorkspace}
/>`,
    ["The plane has six parts, so pass six steps. They can be done in any order.", "The steps are checkboxes. The drawing is decoration, and the count is said out loud."]),
  doc("pages", "brand-page", "Brand Page", "Brand rules you can touch: pull the logo, copy a color and write with the letters.", "Press, partners or your own team use your brand.", "You document components. Use a design system site.",
    `<BrandPage
  title="Take our name, treat it well"
  logo={<Logo />}
  minWidth={72}
  colors={[{ name: "Night", hex: "#14293d", note: "Most of the page" }]}
  type={{ name: "Geist", sample: "Write me something" }}
/>`,
    ["Draw the logo with currentColor and a viewBox, so that it can take any size.", "Colors need six digits. The page picks dark or light text for each one."]),
  doc("pages", "customers-page", "Customers Page", "A wall of customers. Press one and it takes room to speak, while the others step aside.", "You have six or more customers with something to say.", "You have one great story. Use Story Page.",
    `<CustomersPage
  title="They do the work"
  customers={[{ id: "miga", name: "Miga", logo: <MigaLogo />, quote: "Now I bake.", person: "Rosa Pinto", role: "Baker", result: "2 h", resultLabel: "more sleep" }]}
/>`,
    ["Use real words and real logos, with permission.", "Only the open tile is in the page for screen readers, and its button says that it is open."]),
  doc("pages", "about-page", "About Page", "A company told with coins: the people roll in, turn around and take you through the years.", "People want to know who is behind the product.", "The team is large. Show a few people and link to the rest.",
    `<AboutPage
  title="A small company with a long memory"
  people={[{ id: "ana", name: "Ana", role: "Customer care", face: <AgentMark name="Ana" size={80} label={null} />, back: "Answers letters by hand" }]}
  years={[{ year: "2021", title: "A bakery asked for help", text: "It began on a weekend." }]}
/>`,
    ["A photo also works as the face of a coin.", "Keep the back of a coin under six words.", "The years are radio buttons, so the arrows roll the coin."]),
  doc("pages", "contact-letter-page", "Contact Letter Page", "Contact as a letter. It folds, gets its stamp and flies away while you watch.", "People write to you once, and a person will answer.", "They need an answer right now. Use Contact Lines Page.",
    `<ContactLetterPage
  title="Write us a letter"
  to="Acme"
  topics={[{ id: "help", label: "Something broke", icon: <AgentIcon name="trace" size={19} /> }]}
  reply="Ana reads the letters each morning."
  onSend={({ name, email, topic, message }) => save(name, email, topic, message)}
/>`,
    ["It is a real form: the browser checks the fields and can fill in the name and the email.", "If onSend rejects, the letter unfolds with every word still there.", "With reduced motion it goes straight to the answer."]),
  doc("pages", "contact-lines-page", "Contact Lines Page", "Contact as a switchboard. Take the plug to a line, and whoever is there picks up.", "There are several ways to reach you, each with its own person.", "There is only one way. Use a link.",
    `<ContactLinesPage
  title="Pick a line"
  lines={[{
    id: "email",
    label: "Email",
    description: "Anything that needs a file.",
    icon: <AppLogo app="gmail" size={24} label={null} />,
    who: { name: "Ana", role: "Customer care", mark: <AgentMark name="Ana" size={56} label={null} /> },
    answer: "Writes back in about three hours.",
    action: <a href="mailto:hello@acme.com">Write to Ana</a>,
  }]}
/>`,
    ["The lines are radio buttons, so the plug also moves with the arrows or one press.", "Dragging is an extra. Letting go far from a line takes the plug back."]),
  doc("pages", "contact-hours-page", "Contact Hours Page", "Contact as a day. Move the sun and see who is awake to talk with you.", "Your team lives in different cities and people book a call.", "Everyone keeps the same hours. Use a list of free hours.",
    `<ContactHoursPage
  title="Find an hour when we are both awake"
  visitor={{ city: "Mexico City", utcOffset: -6 }}
  day="Tuesday, January 12"
  people={[{ id: "ana", name: "Ana", role: "Customer care", city: "Lima", utcOffset: -5, from: 8, to: 17 }]}
  onBook={({ person, hour }) => book(person, hour)}
/>`,
    ["The sun is a native range input: drag it or use the arrows.", "utcOffset is the one of that day, so think of summer time.", "It knows working hours, not calendars. Check that the hour is free in onBook."]),
  doc("pages", "sign-in-page", "Sign In Page", "The team at the door. They read the email along with you and close their eyes for the password.", "People sign in on a page of their own.", "They sign in inside another page. Use Sign In.",
    `<SignInPage
  brand="Acme"
  title="They kept your seat warm"
  signIn={{ onSubmit: signIn, forgotPasswordUrl: "/reset" }}
/>`,
    ["It contains the h1 of the page. The form is the Sign In block, with the same errors and keyboard behavior.", "The characters never receive what people type. They only know which field has focus and how long the email is."]),
  doc("pages", "ember-page", "Ember Page", "The page of a product with heat in it: an ember breathes behind the headline while the real thing works in front of it.", "Launching a product people understand by watching it work.", "They already have an account. Use Home Screen.",
    `<EmberPage
  brand={{ name: "Tallow", logo: <Logo /> }}
  lines={["Your month closes", "while you have dinner."]}
  text="Tallow matches every payment with its paper."
  action={{ label: "Close December", href: "/start" }}
  month="December"
  entries={entries}
  {...rest}
/>`,
    ["It contains the h1 of the page.", "The month in the hero closes line by line, and waits when it reaches one with a question. It only runs while it is on screen.", "With reduced motion nothing moves: the month goes straight to its question.", "The figure in proof is the sum of its parts. Keep it that way."]),
  doc("pages", "loom-page", "Loom Page", "The page of a product for scattered work. A hill of real knitting grows behind what people write, and the same wool runs through the whole page.", "Launching something that brings loose work together, for teams.", "You need to explain an API or a price. Use Compare Page or Pricing Page.",
    `<LoomPage
  brand={{ name: "Heddle", logo: <Logo /> }}
  title={["Loose threads,", "one finished week."]}
  text="Write what you are working on."
  box={{ label: "What is on your plate?", value: "", action: "Weave the week", done: "Your week is ready" }}
  week={week}
  {...rest}
/>`,
    ["It contains the h1 of the page.", "Every stitch is drawn on a canvas once, and only again when the pattern changes or the pointer pulls the cloth.", "People finish a thread by pressing it. Pass onWeave to make the real plan from what they wrote.", "Set --bora-serif to use your own serif in the headings.", "With reduced motion the cloth is already knitted."]),
  doc("pages", "story-page", "Story Page", "A customer’s story, with one piece of their work carried along by the agents who did it.", "A real customer has results you can measure.", "You have a quote and nothing else. Put it on the launch page.",
    `<StoryPage
  customer="Miga, a bakery in Lisbon"
  title="The bread is hot and the orders are already in"
  intro="Forty cafés send their orders every night."
  facts={[{ value: "2 h", label: "of sleep back every night" }]}
  journey={{ title: "One order, from a phone to the oven", steps }}
  chapters={chapters}
/>`,
    ["It contains the h1 of the page.", "Only publish names, words and numbers the customer has approved."]),
  doc("pages", "compare-page", "Compare Page", "The same job done two ways against one clock that people can wind back and forth.", "People are choosing between you and what they do today.", "The difference is a list of features. Use a table.",
    `<ComparePage
  title="A refund by hand, and a refund with Acme"
  description="Drag the clock to see where the time goes."
  job="Refund a damaged jacket"
  lanes={[byHand, withAcme]}
  rows={rows}
  notFor={{ title: "When you’re better off without us", items: reasons }}
/>`,
    ["It contains the h1 of the page.", "The clock starts when it comes into view, and shows the end right away with reduced motion.", "Measure the times you show, and mark the rows where the other side wins."]),
  doc("pages", "waitlist-page", "Waitlist Page", "Early access to a product. Everyone who waits is a lit window, and joining turns on yours.", "The product isn’t open yet and you want to write to people when it is.", "They can already sign up. Use Launch Page.",
    `<WaitlistPage
  brand={<Logo />}
  title="The night desk for small teams"
  text="Faro answers your customers while you sleep."
  count={1247}
  onJoin={async (email) => (await join(email)).place}
/>`,
    ["It contains the h1 of the page.", "Return the place in the line from onJoin, or it uses the next number.", "Windows light up near the pointer. The city stands still with reduced motion."]),
  doc("pages", "status-page", "Status Page", "How every service is doing, as weather. A flat line is a calm day and a gust is a bad one.", "People need to know whether a problem is yours or theirs.", "You want to watch your own agents. Use Mission Screen.",
    `<StatusPage
  services={[{ name: "Agents", state: "calm", days: minutesOfTrouble }]}
  today="2026-12-22"
  incidents={incidents}
/>`,
    ["It contains the h1 of the page.", "One slider looks back over every service at once, and says in words what happened that day.", "Host it apart from your app, so it stays up when the app doesn’t."]),
  doc("pages", "not-found-page", "Not Found Page", "A missing page, with somebody already looking for it.", "An address leads nowhere.", "The page exists but failed to load. Say so, and offer to try again.",
    `<NotFoundPage action={<a href="/">Go home</a>} />`,
    ["It contains the h1 of the page."]),

  // Motion
  doc("motion", "portrait-kite", "Portrait Kite", "A portrait that flies. The string pulls, the tail follows, and you can grab it or send it a gust.", "You introduce one person: an author, a founder, a speaker.", "You show a team. Use Agent Fan or plain photos.",
    `<div style={{ height: 520 }}>
  <PortraitKite src="/ana.jpg" alt="Ana" home={[0.55, 0.36]} hand={[0.2, 0.95]} />
</div>`,
    ["It fills its parent, so give the parent a height.", "Place whoever holds the string at the hand point.", "With reduced motion it hangs still in a natural pose. It stops while it is out of view."]),
  doc("motion", "rewrite-text", "Rewrite Text", "One version of a text becomes the next in front of you, word by word.", "An agent rewrites something people already read, so they can see what stayed.", "The text is new, or people must approve each change. Use Margin Review.",
    `<RewriteText>{draft}</RewriteText>`,
    ["Words that both versions share glide to their new place. New words keep a tint for a moment.", "It is made for a paragraph or two, not for long documents."]),
  doc("motion", "drift-list", "Drift List", "Items lean into the wind as they change places, land when they arrive and blow away when they leave.", "A queue or a ranking changes while people look at it.", "The order never changes. Use Stagger List.",
    `<DriftList label="Queue">
  {runs.map((run) => <RunCard key={run.id} {...run} />)}
</DriftList>`,
    ["Give every child a stable key.", "A change in the middle of a move continues from where each item is."]),
  doc("motion", "marker-text", "Marker Text", "An agent reads with a marker in its hand, stroke by stroke.", "Point at the exact words an agent found or doubts.", "Most of the text matters. Write a summary.",
    `<MarkerText
  marks={[
    { text: "60 days before that date", note: "the last day is December 31" },
    { text: "a reasonable time", kind: "underline", hue: "teal" },
  ]}
>
  {contract}
</MarkerText>`,
    ["Strokes follow the words over several lines, one after another.", "Screen readers hear the note after the marked words."]),
  doc("motion", "people-row", "People Row", "Faces that make room for your hand. The row parts under the cursor like tall grass, and one name follows you along it.", "You show who is here: a team, the agents of a project, who liked something.", "People need to choose someone from many. Use Mention Input.",
    `<PeopleRow
  people={[{ id: "ana", name: "Ana Ríos", src: "/ana.jpg" }, { id: "claude", name: "Claude", note: "Writing", logo: <AiLogo brand="claude" /> }]}
  max={5}
/>`,
    ["The rest fold into a number. Press it and they come out.", "Without a photo or a logo, you get their initials.", "With onPick each one is a button, and the name also follows the keyboard."]),
  doc("motion", "gust-field", "Gust Field", "Write one line and press Enter: the wind takes it, letter by letter. If something goes wrong, it brings it back.", "One field deserves the whole stage: a waiting list, a newsletter, a wish.", "People fill several fields. Use Text Field.",
    `<GustField
  label="Your email"
  type="email"
  hints={["you@example.com", "ana@acme.com"]}
  onSend={join}
  done="Check your inbox"
/>`,
    ["The hints take turns while the field is empty.", "Reject in onSend and the words return, with your reason under them.", "With reduced motion the words leave at once."]),
  doc("motion", "loose-rows", "Loose Rows", "Questions in one block. The one you open lets go of the rest, with a little bounce, and they close ranks when it is done.", "Questions and answers, settings by topic, details most people skip.", "Everyone needs to read all of it. Leave it open on the page.",
    `<LooseRows
  rows={[{ id: "free", title: "Is it really free?", icon: <CoinIcon />, content: <p>All of it.</p> }]}
  defaultOpen="free"
/>`,
    ["One stays open at a time. Pass many to keep several.", "Icons are optional and fit in 36 pixels."]),
  doc("motion", "scroll-ruler", "Scroll Ruler", "The scrollbar as a ruler. Its lines swell where you are, a card says what part it is, and you can take it by the hand and go.", "A long story, a launch page or a report with clear parts.", "The page has only one or two screens. Use nothing.",
    `<ScrollRuler
  stops={[{ id: "morning", title: "Morning", peek: <img src="/morning.jpg" alt="" /> }]}
  within={box}
/>`,
    ["Each stop is the id of a part of the page.", "Without within it follows the whole page: put it in a fixed box with a height.", "The arrows go from part to part."]),
  doc("motion", "preview-rail", "Preview Rail", "A row of small ticks. Move along it and each one shows you where it leads.", "Many places to go and little room, such as the edge of a canvas.", "There are fewer than four. Use Wind Tabs.",
    `<PreviewRail
  label="Your workspace"
  items={[{ id: "runs", label: "Runs", description: "Jobs that repeat.", preview: <Runs /> }]}
  value={current}
  onChange={setCurrent}
/>`,
    ["The arrows move through it, Home and End go to the ends and Enter chooses.", "The preview is a picture. Don’t put buttons in it."]),
  doc("motion", "picture-blinds", "Picture Blinds", "Pictures as the slats of a blind. The one you touch opens and the others make room.", "Showing four to seven places or works with a picture each.", "People need to compare them side by side.",
    `<PictureBlinds
  label="Your workspace"
  items={[{ id: "memory", title: "Memory", note: "84 notes", picture: <IllustrationMemory /> }]}
  onSelect={open}
/>`,
    ["On a narrow screen the slats lie down.", "By touch, the first press opens a slat and the second one selects it.", "A photo works too: pass an img that covers the space."]),
  doc("motion", "kite-gallery", "Kite Gallery", "A list of big names. The one you point at holds its picture by a string, like a kite.", "Showing works, places or people by their name first.", "The picture matters more than the name. Use Picture Blinds.",
    `<KiteGallery
  label="Work"
  items={[{ id: "miga", title: "Miga", note: "Lisbon", picture: <img src="/miga.jpg" alt="" /> }]}
  onSelect={open}
/>`,
    ["The picture is decoration for screen readers, so say what matters in the title and the note.", "In a narrow space the picture stays above the names, without the string."]),
  doc("motion", "pop-dock", "Pop Dock", "A dock that opens into what you asked for, and changes shape as you go from one to another.", "A few quick panels that are always at hand.", "The panels are full pages. Use App Shell.",
    `<PopDock
  items={[{ id: "agents", label: "Agents", icon: <AgentIcon name="agent" />, content: <Agents /> }]}
/>`,
    ["It opens upwards, so place it at the bottom.", "Escape or pressing the same button closes it."]),
  doc("motion", "source-tether", "Source Tether", "Every claim holds a string to its source. Touch one end and the other answers.", "People need to check where each part of an answer came from.", "The answer has one source. Use Sources.",
    `<SourceTether
  answer={["The budget is still ", { text: "$18,400", source: "sheet" }, "."]}
  sources={[{ id: "sheet", title: "Launch budget", detail: "Row 4", href: "/files/budget" }]}
/>`,
    ["Hover, focus or press a claim. Pressing keeps the string, and Escape lets it go.", "Touching a source pulls every claim that depends on it."]),
  doc("motion", "page-peel", "Page Peel", "Two versions stacked like paper. Pull the top sheet away to compare them in the same spot.", "Compare a before and an after that share their layout, like a page, a photo or a design.", "The change is a few words. Use Rewrite Text or File Diff.",
    `<PagePeel
  frontLabel="Your notes"
  backLabel="What Writer made"
  front={<img src="/before.png" alt="Handwritten notes" />}
  back={<img src="/after.png" alt="A launch plan in a table" />}
/>`,
    ["Drag anywhere on the sheet, or use the arrow keys.", "Both sheets are for looking at. Links and buttons inside them can’t be pressed."]),
  doc("motion", "kite-progress", "Kite Progress", "Progress as a kite on a string. Every step forward lifts it, and a stall lets it sink.", "Something long is running and people want to feel its pace.", "You don’t know how much is left. Use Shimmer Text.",
    `<KiteProgress label="Bringing in 2,400 contacts" value={percent} detail="1,132 so far" />`,
    ["It rests when paused, falls on an error and flies high when done.", "Use one at a time. A list of kites is hard to read."]),
  doc("motion", "wind-tabs", "Wind Tabs", "Tabs whose marker fills like a sail, with panels that come in from the side you are heading to.", "Two to five views share the same place.", "The choice changes a value, not a view. Use Segmented Control.",
    `<WindTabs
  label="Run details"
  value={tab}
  onChange={setTab}
  tabs={[{ id: "steps", label: "Steps", count: 4, panel: <Steps /> }, { id: "files", label: "Files", panel: <Files /> }]}
/>`,
    ["Arrow keys, Home and End move between tabs.", "Only the open panel is on the page. Keep its state outside if it must survive."]),
  doc("motion", "fold-away", "Fold Away", "Folds a card like a letter until nothing is left, and opens the same creases to bring it back.", "Something is archived or dismissed and people may want it back.", "Content opens and closes all the time. Use Smooth Height.",
    `<FoldAway show={!archived}>
  <div style={{ paddingBottom: 12 }}><MessageCard /></div>
</FoldAway>`,
    ["An undo halfway unfolds from where it is.", "The real content stays mounted and keeps its state. Remove it in onGone if nobody can bring it back."]),
  doc("motion", "focus-fan", "Focus Fan", "A hand of cards that lifts your choice to the front.", "A handful of visual options deserve a closer look.", "The labels are long or the list is large. Use a menu.",
    `<FocusFan label="Model" items={choices} value={model} onChange={setModel} />`,
    ["Each face is decorative. Provide a unique id and readable label per choice. Arrow keys switch cards."]),
  doc("motion", "reasoning-bloom", "Reasoning Bloom", "A folded flower listens, thinks and speaks with the agent.", "A voice or chat session needs an expressive presence.", "The viewer needs an exact run history. Use Run Replay.",
    `<ReasoningBloom phase={session.phase} size={180} />`,
    ["Set --bora-bloom to keep your brand color in every pose. With reduced motion each state has its own silhouette."]),
  doc("motion", "context-fold", "Context Fold", "Fold the history of a conversation into a single memory.", "Explain when older messages become a summary.", "People need to inspect individual messages. Use Conversation.",
    `<ContextFold compact={hasSummary} label="Earlier messages" summary="Saved to memory" />`,
    ["Compact only after the agent has saved a summary. The animation is reversible."]),

  doc("motion", "signal-trace", "Signal Trace", "Three streams of evidence converge on a single agent.", "Show retrieval or handoff activity without inventing progress.", "You know the exact number of steps. Use Task Plan.",
    `<SignalTrace active={retrieving} label={retrieving ? "Reading sources" : "Ready"} />`),

  doc("motion", "shimmer-text", "Shimmer Text", "A soft light passes over the text while something happens.", "Work is in progress and you can say what it is.", "Nothing is happening.",
    `<ShimmerText active={running}>Reading 12 files</ShimmerText>`,
    ["The text itself never fades, so it is always readable."]),
  doc("motion", "rolling-number", "Rolling Number", "Digits roll to their new value.", "A number changes while people look at it.", "It changes several times per second.",
    `<RollingNumber value={total} format={{ style: "currency", currency: "USD" }} />`),
  doc("motion", "text-swap", "Text Swap", "One label melts into the next, and the width follows.", "A short label changes in place, like Save to Saved.", "The text is longer than a line.",
    `<TextSwap>{saved ? "Saved" : "Save"}</TextSwap>`),
  doc("motion", "smooth-height", "Smooth Height", "Content changes size and the space around it glides along.", "A card gains or loses content.", "It wraps a long page or a list that grows all the time.",
    `<SmoothHeight>{open ? <Details /> : <Summary />}</SmoothHeight>`),
  doc("motion", "text-reveal", "Text Reveal", "Words come into focus one by one, once.", "The headline of a page.", "Body text, or more than one headline per page.",
    `<h1><TextReveal>Show what your agent is doing</TextReveal></h1>`),
  doc("motion", "token-stream", "Token Stream", "Newly streamed text chunks settle softly into focus without disturbing earlier words.", "Live assistant prose arrives chunk by chunk.", "The full text is already static. Use Text Reveal or plain text.",
    `<TokenStream text={streamedText} streaming={status === "streaming"} />`,
    ["Folds older chunks automatically so long responses keep a shallow DOM.", "Instant with no blur or pulsing cursor when prefers-reduced-motion is set."]),
  doc("motion", "stagger-list", "Stagger List", "Calm staggered entrance for steps, search results or cards with a capped total cascade.", "A short list enters view and benefits from gentle pacing.", "The list updates rapidly or has hundreds of rows.",
    `<StaggerList gap={8}>
  {items.map((item) => <div key={item.id}>{item.label}</div>)}
</StaggerList>`,
    ["Total cascade delay is capped at 420 ms so longer lists never drag."]),
  // Interactive
  doc("interactive", "mac-desktop", "Mac Desktop", "A whole Mac on your page. Windows move, fill the screen and pour into the dock, the menu bar works, and Safari opens real pages.", "You want to show your app where people use it: a landing page, a demo, a portfolio.", "People need your app at its real size. Show the app itself.",
    `<MacDesktop
  windows={[
    { id: "app", app: "Acme", icon: <Logo />, children: <YourApp /> },
    { id: "web", app: "Safari", icon: <SafariIcon />, src: "https://example.com", closed: true },
  ]}
/>`,
    ["Everything scales together, so your app looks as it does on a big screen.", "A page only opens inside if its site allows iframes.", "With bare, your app draws its own top. Mark what moves the window with data-drag.", "On a phone the screen stands up and shows one window at a time.", "Full screen, it takes the size of the real screen.", "With reduced motion, windows appear and leave without the trip."]),
  doc("interactive", "live-island", "Live Island", "What is going on, in one drop of ink. It stretches when you touch it, splits in two when there is more than one thing, and becomes one again when they end.", "Things go on while people do something else: a run, a call, a build.", "It is news, not something going on. Use Toast.",
    `<LiveIsland
  tasks={[{ id: "run", icon: <AiLogo brand="claude" />, title: "Fixing the checkout", short: "62%", progress: 0.62 }]}
/>`,
    ["The first task is the main one, and the second waits in the drop.", "Mark a task as urgent and the island opens on its own.", "It closes with Escape, with a press outside or on itself."]),
  doc("interactive", "safe-dial", "Safe Dial", "For what should never happen by accident. Turn the dial to each number and let it rest: you feel every notch, hear the bolts, and the door opens.", "Something can’t be undone, and rushing is the danger.", "People do it every day. Use Hold Button.",
    `<SafeDial title="Delete the production database" combination={[24, 71, 8]} onOpen={remove}>
  <strong>It is gone</strong>
</SafeDial>`,
    ["The combination is in plain sight. It slows people down, it doesn’t keep anyone out.", "The arrows turn it one notch, and Page Up and Page Down ten.", "Reject in onOpen and the door stays shut, with your reason."]),
  doc("interactive", "ipad-home", "iPad Home", "A whole iPad on your page. Apps grow out of their icons and go back with a push, two of them share the screen, and it turns on its side.", "You want people to touch your app as they would on their sofa: a landing page, a demo, a portfolio.", "Your app only lives on a computer. Use Mac Desktop.",
    `<IpadHome
  apps={[
    { id: "app", name: "Acme", icon: <Logo />, children: <YourApp />, dock: true },
    { id: "web", name: "Safari", icon: <SafariIcon />, url: "example.com", src: "https://example.com" },
  ]}
  widgets={<Forecast />}
/>`,
    ["Push the bar up fast to go home. Go slower and stop, and you see all that is open.", "The three dots on top put another app beside the one you see.", "The time on the right opens the Control Center: the brightness is real, and one button turns the iPad.", "The button on its edge locks it. Pressing a note opens its app.", "A page only opens inside if its site allows iframes.", "With reduced motion, apps change without the trip."]),
  doc("interactive", "apple-watch", "Apple Watch", "A watch to wear on your page. The crown turns, the apps float in their hive, and what needs you taps you on the wrist.", "Showing what your product does when people are away from the desk: a quick yes, a number, a nudge.", "People need to read or write. Use iPad Home or Mac Desktop.",
    `<AppleWatch
  apps={[{ id: "runs", name: "Runs", icon: <RunsIcon />, children: <Runs /> }]}
  gauges={[{ label: "Claude", value: 62, icon: <AiLogo brand="claude" size={23} /> }]}
  alert={{
    id: "push",
    app: "Claude Code",
    icon: <AiLogo brand="claude-code" size={34} />,
    title: "Push to main?",
    actions: [{ label: "Yes, go on", main: true, onPress: approve }],
  }}
/>`,
    ["The crown takes the wheel, a drag or the arrow keys. In the hive it brings the apps closer until you fall into one.", "Nineteen apps fill the hive nicely. The ones with nothing inside only call onOpen.", "A new id in alert is a new tap on the wrist.", "Swipe the face or use the arrows to change it. The cards wait under it.", "On phones that can, it buzzes with each step of the crown."]),
  doc("interactive", "limit-notch", "Limit Notch", "What is left of every AI you pay for, in a tab on the edge. The card glides from one to the next, and its figures turn into the new ones.", "People work with several AIs, each one with its own limits.", "There is only one limit. Use Context Meter or Usage Overview.",
    `<LimitNotch
  agents={[{
    id: "claude",
    name: "Claude Max",
    logo: <AiLogo brand="claude" label={null} />,
    limits: [{ label: "5h limit", used: 38, passed: 30, resets: "3h 31m" }],
    days: tokensPerDay,
  }]}
/>`,
    ["The tick is the time that has gone by. When you spend faster than it, the color changes and it says so.", "Pass over the days to read each one.", "A press keeps the card open. Escape or a press outside closes it.", "The place it lives in needs about 560 pixels of height."]),
  doc("interactive", "silk-gradient", "Silk Gradient", "Light on cloth, on the edge of a planet, or in one long stroke, with real grain. It moves so slowly that you notice it later.", "A cover, a wallpaper or a card deserves light with character.", "There is small text over it. Use a plain surface.",
    `<SilkGradient look="Ember" style={{ height: 420 }}>
  <h1>Good evening</h1>
</SilkGradient>`,
    ["All of them share one WebGL painter, so you can have many on a page.", "It rests out of view, and stays still with reduced motion.", "Without WebGL you still get the colors, as a plain gradient.", "Check the contrast of what you put over it."]),
  doc("interactive", "gradient-shelf", "Gradient Shelf", "Tall strips of light on a shelf. One opens wide, the rest make room, and every color comes off with a press.", "Choosing or showing a palette: a brand page, a theme picker.", "You only need swatches. Use a row of buttons.",
    `<GradientShelf onCopy={(color) => toast({ title: color })} />`,
    ["Pass your own gradients with five colors each.", "A press on a color copies it.", "It also opens with the keyboard, as the focus goes through."]),
  doc("interactive", "mac-keyboard", "Mac Keyboard", "The keyboard of a laptop, key by key. It goes down with yours, lights up under your fingers and sounds like one.", "Teaching shortcuts, a typing game, or a field that deserves a stage.", "People need to type on a phone. They already have a keyboard.",
    `<MacKeyboard onKey={(key) => setText((now) => now + key)} />`,
    ["It is a picture for screen readers: give people a real field to type in.", "It only sounds while someone types in a field or presses its keys.", "On narrow screens only the letters stay, at a size thumbs can hit.", "Caps Lock lights up when yours is on."]),
  doc("interactive", "mac-mouse", "Mac Mouse", "The mouse that is all glass. It leans under your finger, clicks on both sides, and light runs under it when you stroke.", "It goes next to Mac Keyboard, on a desk people can touch.", "People need a real control. This one is for play.",
    `<MacMouse onPress={(side) => say(side)} onStroke={(x, y) => pan(x, y)} />`,
    ["It also leans when people click anywhere else on the page. Turn that off with live.", "On phones it buzzes in small steps while you stroke it.", "It is a picture for screen readers.", "It takes the width of its place."]),
  doc("interactive", "card-table", "Card Table", "Cards on a cloth. They fly from the deck, turn over in the air and fan out in your hand; throw one on the pile to play it.", "Choosing one thing from a handful should be a pleasure: agents, prompts, plans, prizes.", "The order matters or there are more than a dozen. Use a list.",
    `<CardTable
  cards={agents.map((agent) => ({ id: agent.id, label: agent.name, face: <AgentFace agent={agent} /> }))}
  deal={5}
  onPlay={start}
/>`,
    ["Drag a card up to throw it, or just press it. With the keyboard, Tab goes through your hand and Enter plays.", "The first hand waits until people can see the table.", "What you put in face fills a card of 104 by 148 pixels.", "With reduced motion, cards change place without the flight."]),
  doc("interactive", "click-wheel", "Click Wheel", "The player that fits in a pocket. Turn the wheel with your finger, press the middle to go in and Menu to come back.", "A short list deserves to be played with, such as agents, songs or places.", "The list is long or people are in a hurry. Use Command Menu.",
    `<ClickWheel
  title="Agents"
  items={[{ id: "claude", label: "Claude Code", icon: <AiLogo brand="claude-code" size={15} />, note: "3m", view: <Run /> }]}
  onSelect={open}
/>`,
    ["The list is a real one: the arrows move, Enter goes in and Escape comes back.", "Each step ticks, and buzzes on phones that can.", "Without a view, pressing the middle only calls onSelect."]),
  doc("interactive", "flap-board", "Flap Board", "The board of the old stations. Every letter is a pair of flaps that fall until they find the right one.", "A few lines that change now and then and people watch from far, such as runs, orders or arrivals.", "The text is long or changes every second. Use Data Table.",
    `<FlapBoard
  label="What every agent is doing"
  columns={[{ label: "Agent", size: 11 }, { label: "Status", size: 9 }]}
  rows={runs.map((run) => ({ id: run.id, icon: <AiLogo brand={run.brand} />, cells: [run.name, run.status] }))}
/>`,
    ["Only the letters that change turn.", "It shows capitals, numbers and a few signs. Screen readers get your text as you wrote it.", "The size of each column is in letters, and what doesn’t fit is cut.", "With reduced motion the letters just change."]),
  doc("interactive", "record-deck", "Record Deck", "A run pressed on vinyl. Let it play, push the record back with your hand or put the needle where you want.", "Going back over something that took time, such as a run, a call or a song.", "People need an exact moment. Use Run Replay.",
    `<RecordDeck
  title="Checkout fix"
  length={312}
  marks={[{ at: 0, label: "Read the issue" }, { at: 46, label: "Found the bug", note: "tax.ts, line 88" }]}
  onMove={(second) => seek(second)}
>
  <AiLogo brand="claude-code" size={26} />
</RecordDeck>`,
    ["It doesn’t play audio. Connect yours with onMove.", "The record is a slider: the arrows move a second, Page Up and Page Down a tenth, and space plays.", "The rub of the needle is made in the browser, and only while a hand moves it."]),
  doc("interactive", "touch-feel", "Touch Feel", "Put it once in your layout, and everything people press answers: a buzz on phones, and a soft click if you want it.", "You want your whole app to feel solid under the finger.", "Only one button needs it. Call feel() from its handler.",
    `<TouchFeel sound={soundsOn} />

// Or by hand, for what matters
feel("done");`,
    ["Android vibrates. Safari on iPhone uses the click of its own switch, where the system allows it.", "Browsers can’t move the trackpad of a laptop. Use sound there, and let people choose it.", "Switches, sliders and buttons feel different.", "It also exports feel(), with tap, tick, on, off, done, wrong and key."]),
  doc("interactive", "app-dock", "App Dock", "The dock you already know how to use. Apps swell under the pointer, the glass stretches with them, and they hop when they open.", "A few apps or places are always one press away.", "There are more than twelve. Use Command Menu.",
    `<AppDock
  items={[{ id: "slack", label: "Slack", icon: <AppLogo app="slack" size={28} label={null} />, on: true }]}
  onOpen={open}
/>`,
    ["With the keyboard, the apps swell where the focus is.", "It gets smaller before it gets wider than its place.", "Set on when the app has opened. Until then it hops.", "Nothing swells or hops with reduced motion or on a touch screen."]),
  doc("interactive", "grain-logo", "Grain Logo", "Logos and words made of grains. A gust takes one apart and leaves the next, and your hand goes through them like through sand.", "A few logos or words deserve a moment: an opening, a list of integrations.", "People need to compare them. Show them all in a row.",
    `<GrainLogo
  every={4}
  shapes={[
    { id: "slack", label: "Slack", mark: <AppLogo app="slack" label={null} /> },
    { id: "hello", label: "Hello", mark: "hello" },
  ]}
/>`,
    ["Every logo keeps its own colors.", "It rests when nothing moves and when it is out of view.", "With reduced motion, the next one appears without the trip."]),
  doc("interactive", "sail-card", "Sail Card", "A picture printed on a sail that hangs from two rings. The cursor is the wind, and you can pull it.", "One picture deserves to be touched: a cover, a poster or a product.", "People need to read it or compare it. Use a plain image.",
    `<SailCard src="/poster.jpg" alt="Poster of the autumn concert" />`,
    ["It is a real cloth, simulated point by point. It rests while it is off screen.", "Without WebGL, or with reduced motion, people see the plain picture.", "A picture from another site needs CORS to be printed."]),
  doc("interactive", "desk-lamp", "Desk Lamp", "A desk lamp that looks where you look. Its light follows the cursor over whatever you put on the wall.", "A short page or a section worth discovering, such as a night mode or an empty state.", "People come to read a lot of text.",
    `<DeskLamp>
  <h2>We’re open late</h2>
  <p>Someone answers until midnight.</p>
</DeskLamp>`,
    ["The base is a real switch. With the light off, everything is easy to read.", "With the keyboard, the light goes to the control that has the focus."]),
  doc("interactive", "logo-globe", "Logo Globe", "Everything you connect, on a globe you can throw. Press one and it comes to the front.", "Showing twelve to thirty integrations.", "People need to find one by name. Use a list with search.",
    `<LogoGlobe
  label="Integrations"
  items={[{ id: "slack", name: "Slack", note: "Asks your team", logo: <AppLogo app="slack" size={26} label={null} /> }]}
  onSelect={show}
/>`,
    ["The arrows go from one to the next and bring it to the front.", "Keep the items outside the component, or in useMemo, so the globe doesn’t start again."]),
  doc("interactive", "loose-logos", "Loose Logos", "Logos with weight. They fall, roll and pile up, and you can pick one up and throw it.", "The end of a page or a playful way to pick a few apps.", "The order matters.",
    `<LooseLogos
  items={[{ id: "gmail", name: "Gmail", logo: <AppLogo app="gmail" size={28} label={null} /> }]}
  onSelect={toggle}
/>`,
    ["They sleep when they stop, so they cost nothing.", "Dragging one doesn’t press it.", "With reduced motion they are already in their pile."]),
  doc("interactive", "xray-lens", "X-ray Lens", "A lens over your interface. Through it you see what is behind: the query, the code or the drawing.", "Showing where an answer came from, or how something is made.", "People need to read all of what is behind. Use tabs.",
    `<XrayLens under={<Query />}>
  <Answer />
</XrayLens>`,
    ["Both layers share the same box, so place things in the same spots.", "What is on top keeps working. On touch screens people drag the lens.", "Screen readers skip what is behind, so offer it somewhere else too."]),
  doc("interactive", "two-way-picture", "Two-way Picture", "Two pictures under one ribbed lens, like the cards that change when you tilt them.", "A before and an after, or two sides of the same idea.", "People need to compare details. Use Page Peel.",
    `<TwoWayPicture
  label="The office"
  views={["By day", "By night"]}
  front={<img src="/day.jpg" alt="" />}
  back={<img src="/night.jpg" alt="" />}
/>`,
    ["It is a slider, so the arrows and touch turn it too.", "Any drawing works, not only photos."]),
  doc("interactive", "vane-field", "Vane Field", "A field of small weather vanes. The cursor is the wind, and a press sends a gust across.", "The background of a short message, a call to action or an empty state.", "There is a lot of content on top.",
    `<VaneField>
  <h2>Start with one agent</h2>
  <Button>Create it</Button>
</VaneField>`,
    ["It stops drawing when the wind stops.", "With reduced motion the vanes stay still."]),
  doc("interactive", "metal-pass", "Metal Pass", "A pass cut from brushed metal. The light moves with your hand, and it turns over when you press it.", "A membership, a ticket or the plan of an account.", "It holds a payment card. Use Card Pocket.",
    `<MetalPass
  title="Founders"
  name="Ana Torres"
  note="Since 2026"
  number="No. 0142"
  metal="navy"
  back={<p>Bring a friend on Fridays.</p>}
/>`,
    ["Without a back it only follows the light.", "Three metals: navy, steel and brass."]),
  doc("interactive", "plane-slide", "Plane Slide", "Push the paper plane down the runway and it takes off with what you send.", "Something that can’t be taken back and deserves a gesture, such as a payment or a mass email.", "It happens many times a day. Use Button.",
    `<PlaneSlide label="Slide to send $240" doneLabel="On its way" onSend={pay} />`,
    ["The arrows push it too, and End sends it.", "If onSend fails, the plane comes back and says so.", "Wait for the real answer in onSend, so Sent is always true."]),
  doc("interactive", "dust-away", "Dust Away", "Deletes something by turning it into sand that the wind takes. Take it back and every grain returns.", "One item is deleted and people can undo it.", "Many items leave at once. Use Drift List.",
    `<DustAway gone={deleted} onGone={forget}>
  <FileRow file={file} />
</DustAway>`,
    ["The space closes once the sand is gone.", "While it is gone nothing inside can be reached.", "Large areas are heavy to blow away. Keep it to a row or a card."]),
  doc("interactive", "ui-sound", "UI Sound", "More than sixty small sounds for what happens on screen. They are made in the browser, so there are no files to load.", "A sound confirms something people did or something that needs them.", "It would play often without anyone asking.",
    `<UiSound press="send">
  <Button onClick={send}>Send</Button>
</UiSound>

// Or from your code
playSound("agent-done", { volume: 0.5 });`,
    ["Browsers stay silent until the first press on the page.", "Give people a switch with muteSounds. It remembers the choice.", "A sound is a companion. Always show the same thing on screen."]),
  // Illustrations
  doc("illustrations", "illustration-courier", "Night Courier", "A tiny pilot carries a paper plane across the valley. Tap to fly from dusk to dawn.", "A message has left the outbox.", "Use Draft Review if the message still needs approval.",
    `<IllustrationCourier initialSky="night" />`),
  doc("illustrations", "illustration-beacon", "Deep Signal", "A little jellyfish follows your pointer. Tap to turn its lantern on or off.", "Give an idle agent a quiet companion.", "Use a status indicator for connection health.",
    `<IllustrationBeacon initialLight />`),
  doc("illustrations", "illustration-garden", "Connection Garden", "Each app grows on its own stem. Select a flower to send a signal to the others.", "Introduce a handful of connections.", "Managing real permissions needs a settings screen.",
    `<IllustrationGarden apps={["gmail", "slack", "notion"]} onSelect={showDetails} />`),
  doc("illustrations", "illustration-kites", "Kites", "An agent flying the apps it holds as kites, at the end of the day.", "Introducing integrations, or an empty list of apps.", "People need to connect or disconnect one. Use Connector Ring.",
    `<IllustrationKites apps={["gmail", "slack", "notion"]} />`),
  doc("illustrations", "illustration-windmill", "Windmill", "A mill whose sails are the models you can choose.", "Saying that a product works with many models.", "People have to choose one. Use Model Picker.",
    `<IllustrationWindmill brands={["claude", "openai", "gemini", "deepseek", "kimi"]} />`),
  doc("illustrations", "illustration-jar", "Memory Jar", "What an agent remembers, kept as lights in a jar. Point at one to read it.", "Explaining memory, or greeting someone who comes back.", "People need to edit what is remembered. Use Memory Screen.",
    `<IllustrationJar memories={["Ana likes short emails", "Lamps ship on Tuesdays"]} />`),
  doc("illustrations", "illustration-memory", "Memory Scene", "Passages from separate documents wind into a single memory.", "Introduce a knowledge base or the first import.", "People need to inspect an actual match. Use Memory Screen.",
    `<IllustrationMemory />`),

  doc("illustrations", "illustration-approval", "Approval Scene", "A request arrives, someone presses the button, the check draws itself.", "Explaining that people stay in control.", "Next to a real approval.",
    `<IllustrationApproval />`),
  doc("illustrations", "illustration-handoff", "Handoff Scene", "One agent passes its work to the next, and the last one finishes it.", "Explaining how agents work together.", "Showing a real run. Use Agent Tree.",
    `<IllustrationHandoff />`),
  doc("illustrations", "illustration-search", "Search Scene", "A lens passes over documents and the right passage lights up.", "Explaining search or answers with sources.", "Showing real results.",
    `<IllustrationSearch />`),
  doc("illustrations", "illustration-checkpoint", "Checkpoint Scene", "A wind creature rewinds to a saved snapshot and branches onto a verified path.", "Explaining agent checkpoints, rollbacks or safe experimentation.", "Showing real snapshots. Use Checkpoint Tree.",
    `<IllustrationCheckpoint />`),
  doc("illustrations", "illustration-consensus", "Consensus Scene", "Three wind creatures propose in parallel and converge into one verified decision.", "Explaining multi-agent consensus or review workflows.", "Showing live agent proposals. Use Agent Consensus.",
    `<IllustrationConsensus />`),
  doc("illustrations", "illustration", "Illustration", "The canvas the scenes share, to draw your own in the same style.", "You need a scene that isn't here.", "An icon is enough.",
    `<Illustration>
  <rect className="card" x="80" y="40" width="160" height="120" rx="20" />
  <rect className="bar" x="100" y="62" width="90" height="9" rx="4.5" />
</Illustration>`,
    ["Classes: card, soft, bar, solid, accent, tint, line, mark. Add part and an animation name to move something.", "Scenes play once and again on hover, and rest on their last frame."]),
  doc("illustrations", "illustration-drawer", "Drawer Scene", "A wooden drawer of folders. Write a name and the right folder comes up, or pull one out by hand.", "Explaining that everything is kept in one place and can be found.", "People have to find real files. Use File Tree.",
    `<IllustrationDrawer
  title="Shipments"
  folders={[{ id: "osaka", name: "Osaka", lines: ["Ceramics, 214 boxes", "Closed 3 November"] }]}
/>`,
    ["The search looks at names first, then at the lines written on each folder.", "Every folder is a button, so the keyboard can pull them out too."]),
  doc("illustrations", "illustration-wires", "Wires Scene", "Papers come down the wires from the apps where they live, with their real logos. Press an app and its paper arrives.", "Explaining an import, or what your product connects to.", "People are connecting a real account.",
    `<IllustrationWires
  title="Shipment to Osaka"
  sources={[{ app: "gmail", file: "Commercial invoice.pdf" }, { app: "google-drive", file: "Packing list.pdf" }]}
/>`,
    ["The pulse runs down the wire first, and the paper lands when it gets there.", "Press an app again to take its paper back."]),
  doc("illustrations", "illustration-reader", "Reader Scene", "A paper read line by line under an amber ruler. Drag it down and it circles what is wrong, and says why.", "Explaining a review, a check or an audit.", "You have real findings to show.",
    `<IllustrationReader
  title="Commercial invoice"
  lines={[{ label: "Net weight", value: "3,180 kg", issue: "The packing list says 3,810 kg" }]}
/>`,
    ["The ruler is a slider: arrows move it one line, Home and End go to the edges."]),
  doc("illustrations", "illustration-stamps", "Stamps Scene", "A paper that has to go past every desk. Press a rubber stamp and it comes down and leaves its ink.", "Explaining an approval with several people.", "Somebody is approving something for real. Use Approval Card.",
    `<IllustrationStamps
  title="Release of cargo"
  desks={[{ desk: "Accounts", mark: "Paid", date: "13 Nov" }, { desk: "Customs", mark: "Cleared", date: "15 Nov" }]}
/>`,
    ["The ink is drawn with a grain, so no mark looks printed.", "Press a stamp again to clean its mark."]),
  doc("illustrations", "illustration-versions", "Versions Scene", "Two versions of a paper, one over the other. Slide the edge and what changed shows itself.", "Explaining versions, quotes or a comparison.", "People review real changes. Use File Diff.",
    `<IllustrationVersions
  title="Quote"
  before={{ name: "Monday", lines: { Freight: "$2,450" } }}
  after={{ name: "Thursday", lines: { Freight: "$2,690" } }}
/>`,
    ["It finds the changed lines by itself.", "The edge is a range input: drag anywhere on the paper or use the arrows."]),
  doc("illustrations", "illustration-watch", "Watch Scene", "A list that keeps an eye on what has to be there. Turn it on and it goes down the rows, one by one.", "Explaining alerts, checks or missing requirements.", "It is a real checklist somebody works on.",
    `<IllustrationWatch
  title="Watch this shipment"
  items={[{ name: "Packing list" }, { name: "Insurance", missing: true }]}
/>`,
    ["The eye closes when the watch is off, and nothing can be asked for until it opens."]),
  // Charts
  doc("charts", "line-chart", "Line Chart", "Lines and areas that flow into their next shape when the data changes, with a crosshair that glides from point to point.", "Up to six measures change over time.", "People want to ask about a stretch. Use Tide Chart.",
    `<LineChart
  label="Revenue per month"
  series={["This year", "Year before"]}
  data={months.map((month) => ({ label: month.name, values: [month.now, month.before] }))}
  area
/>`,
    ["Change the data and the lines travel to it, axis included.", "Up to six series. Group the rest."]),
  doc("charts", "bar-chart", "Bar Chart", "Bars that grow, stack, lie down and change places without ever jumping.", "Comparing amounts across periods or groups.", "There is one number. Show the number.",
    `<BarChart
  label="Revenue by region"
  series={["Plans", "Services"]}
  data={[{ label: "Europe", values: [102, 61] }, { label: "Africa", values: [23, 18] }]}
  stacked
/>`,
    ["The axis starts at zero. Negative values are not supported.", "For a single series, give each bar a value and leave out series."]),
  doc("charts", "sparkline", "Sparkline", "A line the size of a word. It says where something is going and gets out of the way.", "A number needs its recent past next to it: in a card, a table or a sentence.", "People need the exact values. Use Line Chart.",
    `<Sparkline label="Revenue" values={last30} tone="up" readable />`,
    ["Without readable it is a picture with a description, so a table full of them stays easy to tab through."]),
  doc("charts", "donut-chart", "Donut Chart", "Parts of a whole as rounded arcs. Point at one and the middle tells you how much it is.", "Two to six parts of one total.", "Parts are almost equal, or there are many. Use Bar Chart.",
    `<DonutChart
  label="Monthly revenue"
  parts={[{ name: "Team", value: 42900 }, { name: "Starter", value: 18400 }]}
  format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
  value={plan}
  onChange={setPlan}
/>`,
    ["Pass onChange to let people filter by a part."]),
  doc("charts", "composition-chart", "Composition Chart", "How the parts of a whole change over time. Leave one out and the rest take its place.", "The mix matters more than the total: sources, plans, devices.", "The total matters. Use stacked bars in Bar Chart.",
    `<CompositionChart
  label="Where visits come from"
  series={["Search", "Direct", "Social"]}
  data={days.map((day) => ({ label: day.name, values: day.visits }))}
/>`,
    ["Values can be amounts. It works out the shares.", "The last part can’t be left out."]),
  doc("charts", "funnel-chart", "Funnel Chart", "Where people leave. The curve between two stages is the loss, so the steep ones are where to look.", "People go through steps in order: buying, signing up, hiring.", "People come and go between steps. Use Sankey Chart.",
    `<FunnelChart
  label="From first visit to first payment"
  stages={[{ name: "Visited", value: 24000 }, { name: "Signed up", value: 15600 }, { name: "Paid", value: 4320 }]}
/>`,
    ["Each stage is also compared with the one before it."]),
  doc("charts", "treemap", "Treemap", "Every part takes the room it deserves, next to its own kind. When the numbers change, the tiles move over.", "Many parts in a few groups: budgets, portfolios, storage.", "There are fewer than six parts. Use Donut Chart.",
    `<Treemap
  label="What our software costs"
  groups={[{ name: "Cloud", items: [{ name: "AWS", value: 2100, mark: <TechLogo tech="aws" label={null} /> }] }]}
/>`,
    ["Small tiles hide their text. The note and the table keep it.", "Up to six groups."]),
  doc("charts", "sankey-chart", "Sankey Chart", "Where an amount comes from and where it goes. Point at a place and only its currents stay lit.", "Something splits and joins on its way: money, energy, visits.", "It only gets smaller. Use Funnel Chart.",
    `<SankeyChart
  label="From sales to profit"
  nodes={[{ id: "plans", name: "Plans", color: 1 }, { id: "revenue", name: "Revenue" }]}
  links={[{ from: "plans", to: "revenue", value: 70 }]}
/>`,
    ["Places find their own column. Links can’t go in a circle."]),
  doc("charts", "bump-chart", "Bump Chart", "Who overtakes whom. Point at a line to follow it through the others, and press to keep it.", "The order matters, not the distance: rankings, leagues, priorities.", "The distance matters. Use Line Chart.",
    `<BumpChart
  label="What the team opens first"
  moments={["Apr", "May", "Jun"]}
  series={[{ name: "Slack", ranks: [2, 1, 1], mark: <AppLogo app="slack" label={null} /> }]}
/>`,
    ["Give every line one rank for each moment, without ties."]),
  doc("charts", "heat-calendar", "Heat Calendar", "A season of days at a glance. Drag over a stretch and it tells you what it adds up to.", "Two to six months of something that happens daily.", "You have a whole year. Use Commit Calendar.",
    `<HeatCalendar
  label="Runs per day"
  days={[{ date: "2026-12-01", value: 12 }, { date: "2026-12-02", value: 4 }]}
  unit={["run", "runs"]}
  onRange={(range) => filter(range)}
/>`,
    ["With the keyboard, Shift and the arrows choose a stretch."]),
  doc("charts", "dot-histogram", "Dot Histogram", "A pile with one dot for everything that happened. Drag across it to keep a part, and split it to see when.", "How something is spread, and each case counts: daily moves, answer times, ages.", "There are more than about 8,000. Group them and use Bar Chart.",
    `<DotHistogram
  label="Every day of an index"
  points={days.map((day) => ({ value: day.change, group: day.year }))}
  step={0.2}
  groupName="year"
  format={(value) => value + "%"}
/>`,
    ["Dots are drawn on a canvas, so thousands of them move at once.", "Keep the points outside the component or memoize them: a new list falls again."]),
  doc("charts", "status-bar", "Status Bar", "How a service has been, day by day. The bars rise under the pointer like grass, and the bad days are already marked.", "People want to know if they can trust a service.", "You need the whole page. Use Status Page.",
    `<StatusBar name="Payments" mark={<AppLogo app="stripe" label={null} />} periods={[{ label: "Dec 25", state: "up" }, { label: "Dec 26", state: "slow", note: "Pages took 4 seconds" }]} />`,
    ["Bad days are also shorter, so color is never the only signal."]),
  doc("charts", "candlestick-chart", "Candlestick Chart", "Prices that breathe. The last candle stretches as it trades, and the whole chart makes room when the price runs away.", "People trade, or watch a price closely.", "They only want to know if it went up. Use Sparkline.",
    `<CandlestickChart
  label="ETH / USD, 5 min"
  candles={[{ id: 1, time: "14:05", open: 2360, high: 2372, low: 2351, close: 2369, volume: 278 }]}
/>`,
    ["Keep the id of each candle. To move on, drop the first and add one at the end."]),
  doc("charts", "order-book", "Order Book", "Who wants to buy and who wants to sell, at every price. The depth breathes behind the numbers, so they never move.", "People place orders and need to see the other side.", "They only need the price.",
    `<OrderBook
  label="SOL / USD"
  asks={[{ price: 246, size: 284 }]}
  bids={[{ price: 245.7, size: 194 }]}
  onPick={setPrice}
/>`,
    ["Both lists go from the best price to the worst.", "It is a real table, so screen readers read it row by row."]),
  doc("charts", "volume-profile", "Volume Profile", "At which prices people agreed. The longest bar is where most of it happened, and the lit ones hold most of the day.", "The price where things traded matters more than when.", "Time matters more. Use Candlestick Chart.",
    `<VolumeProfile label="BTC / USD, today" unit="BTC" levels={[{ from: 64000, to: 64100, volume: 18 }]} />`,
    ["It finds the busiest price and the fair area by itself."]),
  doc("charts", "liquidity-heatmap", "Liquidity Heatmap", "Where the big orders wait. They glow like embers, and the price walks between them.", "Showing an amount over price and time, or over any two scales.", "One scale is enough. Use Volume Profile.",
    `<LiquidityHeatmap label="SOL / USD, orders that wait" times={times} prices={prices} depth={depth} trace={paid} unit="SOL" />`,
    ["depth has one row for each price and one value for each moment.", "One color that gets brighter, so it also reads in gray."]),
  doc("charts", "price-target-fan", "Price Target Fan", "What a price did, and the three ways it could go. Walk into the future and the fan opens under your finger.", "There is a history and a few opinions about the future.", "The future is a range you calculated. Use Tide Chart.",
    `<PriceTargetFan
  label="Andina Coffee"
  history={[{ label: "Nov 2026", price: 171 }, { label: "Dec 2026", price: 178 }]}
  targets={{ low: 158, mean: 214, high: 246 }}
  horizon="Dec 2027"
/>`,
    ["Dotted lines are opinions. The solid one happened."]),
  doc("charts", "returns-calendar", "Returns Calendar", "Good and bad months, year after year. The stronger the month, the stronger the color, and the year adds them up as money does.", "Monthly results over several years, good and bad.", "You only have one year. Use Bar Chart.",
    `<ReturnsCalendar label="Monthly returns" years={[{ year: 2026, months: [4.1, -2.3, 6, 1.2, 0.4, 3.8, null, null, null, null, null, null] }]} />`,
    ["Totals are compounded, not summed.", "Use null for months that haven’t happened."]),
  // Glances
  doc("backgrounds", "pixel-scene", "Pixel Scene", "The easel under the pixel backgrounds: a closed palette, an ordered dither, layers that slide, and the pace of old films.", "You want a pixel scene that isn’t here yet.", "One of the ready ones fits. Change its colors.",
    `<PixelScene
  colors={["#0b2f33", "#1f7a7c", "#f7efd8"]}
  draw={(b) => { for (let x = 0; x < b.w; x++) for (let y = 0; y < b.h; y++) b.shade(x, y, [0, 1, 2], y / b.h); }}
/>`,
    ["draw runs twelve times a second, only while people can see it. Paint what stays still inside layer, and it is kept.", "The brush works in art pixels and in places of the palette, never in colors.", "What you put in children goes over the scene."]),
  doc("backgrounds", "pixel-peaks", "Pixel Peaks", "A high lake in the Andes. Clouds pass, the water breaks the mountain in strips, and the llamas eat.", "A first screen with room for a headline in the sky.", "The page is small or full of text. Use a plain color.",
    `<PixelPeaks look="Dawn">
  <h1>See the whole range</h1>
</PixelPeaks>`,
    ["Place it in a box with a height. It fills it and picks the size of its pixels.", "Pass colors to paint it with the palette of your brand.", "With reduced motion, or with speed 0, it is a still picture."]),
  doc("backgrounds", "pixel-harbor", "Pixel Harbor", "A lighthouse at night. The beam goes around, the moon leaves a road on the water, and a boat comes home.", "Something that watches, waits or keeps people safe.", "You need it bright. Use Pixel Peaks at noon.",
    `<PixelHarbor look="Watch">
  <h1>Somebody stays up</h1>
</PixelHarbor>`,
    ["Place it in a box with a height. It fills it and picks the size of its pixels.", "Pass colors to paint it with the palette of your brand.", "With reduced motion, or with speed 0, it is a still picture."]),
  doc("backgrounds", "pixel-city", "Pixel City", "A city in the rain. Windows go on and off, the train crosses, and the wet street keeps the lights.", "Products that work at night, for shops, kitchens and teams.", "People will read a lot over it.",
    `<PixelCity look="Rain">
  <h1>Open all night</h1>
</PixelCity>`,
    ["dry leaves the rain out.", "Place it in a box with a height. It fills it and picks the size of its pixels.", "Pass colors to paint it with the palette of your brand.", "With reduced motion, or with speed 0, it is a still picture."]),
  doc("backgrounds", "pixel-pines", "Pixel Pines", "A clearing between pines. Mist crawls through the trunks, the stream runs, and a deer looks up.", "Quiet products: writing, reading, focus.", "The page wants to be loud.",
    `<PixelPines look="Mist">
  <h1>A quiet place to think</h1>
</PixelPines>`,
    ["Place it in a box with a height. It fills it and picks the size of its pixels.", "Pass colors to paint it with the palette of your brand.", "With reduced motion, or with speed 0, it is a still picture."]),
  doc("backgrounds", "pixel-orbit", "Pixel Orbit", "A planet with a ring, turning under its own storms while a small ship goes by.", "Big ambitions, with the text on the left.", "The text goes in the middle. The planet lives on the right.",
    `<PixelOrbit look="Rust">
  <h1>Small crew, long trips</h1>
</PixelOrbit>`,
    ["Place it in a box with a height. It fills it and picks the size of its pixels.", "Pass colors to paint it with the palette of your brand.", "With reduced motion, or with speed 0, it is a still picture."]),
  doc("backgrounds", "pixel-viaduct", "Pixel Viaduct", "A train over a stone viaduct. Its smoke hangs in the air, and mist fills the valley.", "Anything that arrives on time: releases, orders, trips.", "The box is low. The arches need height.",
    `<PixelViaduct look="Golden">
  <h1>Every Friday, on time</h1>
</PixelViaduct>`,
    ["Place it in a box with a height. It fills it and picks the size of its pixels.", "Pass colors to paint it with the palette of your brand.", "With reduced motion, or with speed 0, it is a still picture."]),
  doc("glances", "glance", "Glance", "One number you can read from across the room, and room for the drawing that explains it. All the others are built on it.", "You need a glance that isn’t here yet.", "One of the ready ones says it already.",
    `<Glance label="Battery" icon={<BatteryIcon />} value={82} unit="%" side="Charging" color="#5fe08a">
  <YourDrawing />
</Glance>`,
    ["Numbers roll to their next value.", "Pass bare to put several on one dark surface.", "GlanceScrub lets people read any drawing with a finger, the mouse or the arrows, and useGlide moves its numbers softly."]),
  doc("glances", "commit-glow", "Commit Glow", "Your last months as a panel of small lights. They wake up under your hand, and a new commit sends a wave through all of them.", "Showing that a person or a project is alive.", "People need the exact dates. Use Commit Calendar.",
    `<CommitGlow days={[0, 3, 7, 2, …]} />`,
    ["The oldest day goes first, and seven make a column.", "The number above turns into the day you touch."]),
  doc("glances", "build-strip", "Build Strip", "A build you can follow without reading the log. The strips light up one by one, and close into a single piece when it is ready.", "A build, a deploy or an upload with a known end.", "You don’t know how long it takes. Use Shimmer Text.",
    `<BuildStrip status="building" progress={0.7} seconds={72} branch="main" commit="7e2c4fa" logo={<Vercel />} />`,
    ["When it fails, the strips that were lit turn red and fall back.", "Change the words for each status with words."]),
  doc("glances", "ping-line", "Ping Line", "How fast something answers, as it happens. The line flows to the left without a jump, and its head glows where you are now.", "A measure arrives every second or two.", "The data is still. Use Sparkline.",
    `<PingLine values={lastMinute} side="p95" limit={120} times={["09:09", "09:39", "10:09"]} />`,
    ["Add a value and drop the first one: it learns the pace on its own.", "From limit on it turns red."]),
  doc("glances", "water-fill", "Water Fill", "How much is in, as water that has weight. Drag it and it swings, throws bubbles and takes a moment to calm down.", "A goal people fill little by little: water, savings, storage.", "The number goes down as often as up.",
    `<WaterFill value={liters} goal={2.5} onChange={setLiters} />`,
    ["Leave onChange out and it only shows.", "The arrows move it a sip at a time."]),
  doc("glances", "load-dials", "Load Dials", "How hard a machine is working. Dials that breathe with it, turn red when it is too much, and tell you what is left when you come close.", "One to three things that go from empty to full.", "There are more than four. Use Bar Chart.",
    `<LoadDials items={[{ id: "cpu", label: "CPU", value: 56 }, { id: "ram", label: "RAM", value: 71 }]} />`,
    ["They take turns between ticks and an arc. Choose with look.", "From limit on, 88 if you don’t say, they turn red."]),
  doc("glances", "branch-bridge", "Branch Bridge", "A pull request as a way out and a way back. Commits land on the bridge, and pressing the end of it brings them home.", "The state of one pull request, in a card or a side panel.", "People need to read the changes. Use File Diff.",
    `<BranchBridge number={248} added={184} removed={32} commits={["Tax line", "Round once"]} merged={merged} onMerge={merge} />`,
    ["Come close to a commit to read it.", "Leave onMerge out and nobody can press."]),
  doc("glances", "pulse-zones", "Pulse Zones", "A heart that beats at the real pace. Every stretch keeps its lowest and highest, and a pearl shows which zone you are in.", "A heart rate, or any pace with zones.", "There are no zones. Use Ping Line.",
    `<PulseZones bpm={135} history={[[118, 126], [121, 131], …]} max={190} />`,
    ["The zones are the five of training, from half of max up.", "With reduced motion the heart rests."]),
  doc("glances", "flight-arc", "Flight Arc", "Where the plane is. Take it by the hand and fly ahead to see what time it will be.", "One trip from one place to another: a flight, a package, a ride.", "There are several stops.",
    `<FlightArc from="LIM" to="CDG" departs="19:35" arrives="15:20" minutes={705} progress={0.46} />`,
    ["Times are local, as on the ticket, and minutes says how long it really takes.", "When they let go, the plane returns to where it is."]),
  doc("glances", "climb-bars", "Climb Bars", "The hill behind you, in slices. Run a finger over it and the slices rise to meet you, like grass.", "A height, a depth or a sum that grows along the way.", "It can go below zero. Use Bar Chart.",
    `<ClimbBars heights={lastHalfHour} times={["−30 min", "−15", "Now"]} />`,
    ["The white one is where you are."]),
  doc("glances", "run-map", "Run Map", "The way you ran, drawn as you ran it. Slide over the map and go back to any point: how far, how long, how fast.", "A run, a ride or a delivery that is over or still going.", "People need to find their way. Use a real map.",
    `<RunMap distance={5.24} seconds={1602} route={[[38, 142], [50, 134], …]} />`,
    ["The route lives in a box of 220 by 180.", "Pass map to put your own picture under it."]),
  doc("glances", "degree-bars", "Degree Bars", "The temperature between the coldest and the warmest of the day. Give it onChange and it turns into a thermostat you slide.", "A value between two ends, where warm and cold mean something.", "The scale has no feeling. Use Range Slider.",
    `<DegreeBars value={23} low={16} high={27} side="Clear" onChange={setDegrees} />`,
    ["The bars make room for the white one."]),
  doc("glances", "sleep-steps", "Sleep Steps", "A night as steps going down into deep sleep and back up. Walk over it and it tells you where you were at that hour.", "Someone goes through a few states over time.", "The states have no order. Use Status Bar.",
    `<SleepSteps start="23:16" stages={[{ stage: "light", minutes: 22 }, { stage: "deep", minutes: 41 }, …]} />`,
    ["The total leaves out the time awake.", "Change the names with words."]),
];
