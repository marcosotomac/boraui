import { FeatureMosaic } from "../../registry/boraui/feature-mosaic";
import { IllustrationDrawer, type DrawerFolder } from "../../registry/boraui/illustration-drawer";
import { IllustrationReader, type ReaderLine } from "../../registry/boraui/illustration-reader";
import { IllustrationStamps, type StampDesk } from "../../registry/boraui/illustration-stamps";
import { IllustrationVersions, type PaperVersion } from "../../registry/boraui/illustration-versions";
import { IllustrationWatch, type WatchItem } from "../../registry/boraui/illustration-watch";
import { IllustrationWires, type WiresSource } from "../../registry/boraui/illustration-wires";
import type { Examples } from "./shared";

const sources: WiresSource[] = [{ app: "gmail", file: "Commercial invoice.pdf" }, { app: "google-drive", file: "Packing list.pdf" }, { app: "whatsapp", file: "Photo of the seal.jpg" }];
const folders: DrawerFolder[] = [
  { id: "osaka", name: "Osaka", lines: ["Ceramics, 214 boxes", "Closed 3 November"] }, { id: "genoa", name: "Genoa", lines: ["Marble, 18 slabs", "Closed 9 November"] }, { id: "callao", name: "Callao", lines: ["Coffee, 320 sacks", "At customs since Tuesday"] },
  { id: "izmir", name: "Izmir", lines: ["Dried figs, 90 crates", "Sails on Friday"] }, { id: "porto", name: "Porto", lines: ["Cork, 41 bales", "Waiting for a price"] }, { id: "busan", name: "Busan", lines: ["Bearings, 12 pallets", "Arrives 4 January"] },
];
const lines: ReaderLine[] = [{ label: "Boxes", value: "214" }, { label: "Net weight", value: "3,180 kg", issue: "The packing list says 3,810 kg" }, { label: "Tariff code", value: "6911.10" }, { label: "Terms", value: "FOB", issue: "The port is missing" }];
const desks: StampDesk[] = [{ desk: "Warehouse", mark: "Counted", date: "12 Nov" }, { desk: "Accounts", mark: "Paid", date: "13 Nov" }, { desk: "Customs", mark: "Cleared", date: "15 Nov" }];
const before: PaperVersion = { name: "Monday", lines: { Freight: "$2,450", Port: "Callao", "Free days": "7", Insurance: "Included" } }, after: PaperVersion = { name: "Thursday", lines: { Freight: "$2,690", Port: "Callao", "Free days": "14", Insurance: "Included" } };
const items: WatchItem[] = [{ name: "Commercial invoice" }, { name: "Packing list" }, { name: "Certificate of origin", missing: true }, { name: "Insurance", missing: true }];

const art = {
  drawer: <IllustrationDrawer title="Shipments" folders={folders} defaultQuery="Callao" placeholder="Find a shipment" />,
  wires: <IllustrationWires title="Shipment to Osaka" sources={sources} />,
  reader: <IllustrationReader title="Commercial invoice" note="No. 4471" lines={lines} defaultRead={2} />,
  stamps: <IllustrationStamps title="Release of cargo" note="No. 4471" desks={desks} />,
  versions: <IllustrationVersions title="Quote" before={before} after={after} />,
  watch: <IllustrationWatch title="Watch this shipment" items={items} />,
};

export const papers: Examples = {
  "illustration-drawer": [["Look for one, or pull it out", art.drawer]],
  "illustration-wires": [["Press an app", art.wires]],
  "illustration-reader": [["Drag the ruler down", art.reader]],
  "illustration-stamps": [["Press the stamps", art.stamps]],
  "illustration-versions": [["Slide the edge", art.versions]],
  "illustration-watch": [["Turn it off and on", art.watch]],
  "feature-mosaic": [["Six things a product does", <FeatureMosaic title="Every paper of a shipment, in one drawer" description="Papers come from everywhere. Here they are gathered, read, compared and stamped before the ship leaves." cells={[
    { title: "Gather", text: "Papers arrive from the apps where people already send them.", art: art.wires },
    { title: "Read", text: "Every line is read against the others, and what doesn’t match is marked.", art: art.reader },
    { title: "Compare", text: "Put Thursday’s quote over Monday’s and see what moved.", art: art.versions },
    { title: "Find", text: "Write the port and its folder comes up.", art: art.drawer },
    { title: "Watch", text: "Know which paper is missing while there is still time to ask.", art: art.watch },
    { title: "Release", text: "The paper goes past every desk, and each one leaves its stamp.", art: art.stamps },
  ]} />]],
};
