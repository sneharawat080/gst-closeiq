import type { Reg } from "./domain";

// Prior checkpoint codes: R ready, A awaiting review, B blocked.
const sites: Record<
  string,
  [string, string, string, string, string, string, number, number]
> = {
  MH: [
    "Pune assembly plant",
    "Sahyadri Motion Works",
    "Deccan Drive Systems",
    "Press tooling",
    "RARRR",
    "Tooling invoice references checked against the Pune workbook.",
    376000,
    248000,
  ],
  KA: [
    "Bengaluru components unit",
    "Nila Precision Tools",
    "Kaveri Motor Works",
    "Motor housings",
    "ABRRA",
    "Four Apex invoices need a separate supplier check.",
    48600,
    32200,
  ],
  DL: [
    "Okhla distribution centre",
    "Atlas Cartons",
    "Capital Dispatch Services",
    "Industrial cartons",
    "RRARR",
    "Packing slips and warehouse receipts agree.",
    195000,
    91400,
  ],
  GJ: [
    "Vadodara fabrication plant",
    "Meridian Castings",
    "Sabarmati Alloy Works",
    "Cast iron frames",
    "BRARR",
    "Casting receipts matched. Review the November goods receipt notes.",
    178500,
    143200,
  ],
  HR: [
    "Manesar workshop",
    "Aravali Dies",
    "Northline Tooling",
    "Stamping dies",
    "ARRAR",
    "Tooling quantities verified against the stores ledger.",
    217000,
    95000,
  ],
  TN: [
    "Hosur machining centre",
    "Coral CNC Works",
    "Delta Cutting Tools",
    "Machined shafts",
    "RRBRR",
    "Revised shaft quantities matched the supplier schedule.",
    207600,
    157800,
  ],
  UP: [
    "Noida electronics unit",
    "Prism Relay Works",
    "Avadh Cable Systems",
    "Control relays",
    "BARAR",
    "Two relay consignments used one delivery note. Both receipts are attached.",
    213400,
    168800,
  ],
  RJ: [
    "Jaipur warehouse",
    "Dune Pallet Works",
    "Maru Packaging",
    "Export crates",
    "ARBRR",
    "Packaging invoices checked against dispatch records.",
    185700,
    179500,
  ],
  TS: [
    "Hyderabad test lab",
    "Orbit Calibration",
    "Veda Instruments",
    "Pressure gauges",
    "AARRR",
    "Gauge serial numbers matched the equipment register.",
    265500,
    129300,
  ],
  WB: [
    "Howrah fabrication unit",
    "Hooghly Foundry",
    "Eastline Metals",
    "Rolled steel",
    "ABARB",
    "A revised steel invoice replaced the original. Verify the replacement reference.",
    253700,
    188400,
  ],
  PB: [
    "Ludhiana production line",
    "Five Rivers Fasteners",
    "Sutlej Gear Works",
    "Gear blanks",
    "RARBR",
    "Batch receipts reconciled with the machining log.",
    302800,
    171900,
  ],
  KL: [
    "Kochi service depot",
    "Malabar Field Services",
    "Harbour Parts",
    "Pump assemblies",
    "BRARA",
    "Service parts matched against the depot worksheet.",
    289300,
    218700,
  ],
};
export const months = ["Jun", "Jul", "Aug", "Sep", "Oct"];
export function site(r: Reg) {
  const code = r.id.slice(0, 2);
  const [location, first, second, material, track, review, a, b] = sites[code];
  return {
    location,
    first,
    second,
    material,
    track,
    review:
      code === "KA" && !r.issue
        ? "All four Apex invoices have been reconciled."
        : review,
    a,
    b,
    ref: code + "-GRN-1126",
  };
}
export function ledger(
  r: Reg,
  missing: { invoice: string; date: string; itc: number }[],
) {
  const { first, second, material, a, b } = site(r);
  const list = [
    a * 100,
    b * 100,
    r.base[0] -
      (a + b) * 100 -
      (r.id.startsWith("KA") ? missing.reduce((s, x) => s + x.itc, 0) : 0),
  ].map((itc, i) => ({
    invoice: r.id.slice(0, 2) + "-26-" + [124, 167, 208][i],
    date: [4, 12, 23][i] + " Nov",
    supplier: i === 1 ? second : first,
    description: material,
    itc,
    match: "Matched",
  }));
  if (r.id.startsWith("KA"))
    list.push(
      ...missing.map((x) => ({
        ...x,
        supplier: "Apex Industrial Components",
        description: "Motor components",
        match: r.fixed ? "Matched" : "Missing",
      })),
    );
  const change = r.values[0] - r.base[0];
  if (change)
    list.push({
      invoice: "MH-26-239",
      date: "28 Nov",
      supplier: second,
      description: "Tooling adjustment",
      itc: change,
      match: "Added in V2",
    });
  if (r.values[1])
    list.push({
      invoice: "MH-REV-09",
      date: "30 Nov",
      supplier: "Internal adjustment",
      description: "Credit reversal",
      itc: -r.values[1],
      match: "Reversed",
    });
  return list;
}
