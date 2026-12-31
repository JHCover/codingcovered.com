/** Simple drawings in place of product photos. A look is "shape:color:second color". */
const SHAPES = {
  tin: (a, b) => `<path d="M26 30h48v50q0 6-6 6H32q-6 0-6-6z" fill="${a}"/><path d="M23 22q0-6 6-6h42q6 0 6 6v10H23z" fill="${b}"/><path d="M34 46h32v24H34z" fill="${b}"/><path d="M40 53h20M40 61h13" stroke="${a}" stroke-width="3" stroke-linecap="round"/>`,
  jar: (a, b) => `<path d="M30 32h40q6 6 6 14v32q0 8-8 8H32q-8 0-8-8V46q0-8 6-14z" fill="${a}"/><path d="M29 18h42v12H29z" fill="${b}"/><path d="M34 50h32v20H34z" fill="#fff" opacity=".85"/><path d="M41 60h18" stroke="${b}" stroke-width="3" stroke-linecap="round"/>`,
  teapot: (a, b) => `<path d="M68 42q22-2 20 14-2 13-22 15" fill="none" stroke="${a}" stroke-width="6"/><path d="M34 60Q18 58 9 40l9-4q8 12 18 13z" fill="${a}"/><ellipse cx="51" cy="60" rx="27" ry="24" fill="${a}"/><path d="M34 39q17-12 34 0l-2 5H36z" fill="${b}"/><circle cx="51" cy="28" r="5" fill="${b}"/><path d="M36 84h30" stroke="${b}" stroke-width="5" stroke-linecap="round"/>`,
  mug: (a, b) => `<path d="M66 40q20-4 20 13t-20 15" fill="none" stroke="${a}" stroke-width="7"/><path d="M22 28h48v46q0 10-10 10H32q-10 0-10-10z" fill="${a}"/><path d="M22 28h48v9H22z" fill="${b}"/>`,
  cup: (a, b) => `<path d="M70 44q15-2 14 9-1 9-18 10" fill="none" stroke="${a}" stroke-width="5"/><path d="M22 38h50q-1 32-25 32T22 38z" fill="${a}"/><path d="M22 38h50v5H22z" fill="${b}"/><ellipse cx="47" cy="78" rx="34" ry="6" fill="${a}"/><path d="M14 79q33 10 66 0" fill="none" stroke="${b}" stroke-width="2.5"/>`,
  glass: (a, b) => `<path d="M26 20h48l-5 60q-1 6-7 6H38q-6 0-7-6z" fill="${a}"/><path d="M33 40h34l-3 36q0 3-4 3H40q-4 0-4-3z" fill="${b}"/>`,
  kettle: (a, b) => `<path d="M30 40Q32 14 52 14t22 26" fill="none" stroke="${b}" stroke-width="7"/><path d="M26 60L10 42l8-5 16 11z" fill="${a}"/><path d="M34 38h36q14 12 14 40 0 8-8 8H28q-8 0-8-8 0-28 14-40z" fill="${a}"/><path d="M38 33h28v8H38z" fill="${b}"/>`,
  gooseneck: (a, b) => `<path d="M34 74Q12 72 18 46q2-12-8-14" fill="none" stroke="${a}" stroke-width="6"/><path d="M72 42q20-2 18 16-2 14-14 14" fill="none" stroke="${b}" stroke-width="7"/><path d="M36 36h34l8 42q0 8-8 8H36q-8 0-8-8z" fill="${a}"/><path d="M38 28h30v8H38z" fill="${b}"/>`,
  tray: (a, b) => `<ellipse cx="50" cy="54" rx="42" ry="22" fill="${b}"/><ellipse cx="50" cy="50" rx="42" ry="22" fill="${a}"/><ellipse cx="50" cy="50" rx="31" ry="15" fill="none" stroke="${b}" stroke-width="3"/><ellipse cx="50" cy="50" rx="14" ry="6" fill="none" stroke="${b}" stroke-width="3"/>`,
  infuser: (a, b) => `<path d="M28 34h44l-5 42q-1 8-9 8H42q-8 0-9-8z" fill="${a}"/><path d="M36 44l24 30M48 42l16 20M34 56l18 22M64 44L40 74M52 42L36 62M66 56L50 78" stroke="${b}" stroke-width="2"/><path d="M20 28h60v8H20z" fill="${b}"/>`,
  scoop: (a, b) => `<path d="M44 52L82 14l8 8-38 38z" fill="${b}"/><ellipse cx="36" cy="66" rx="24" ry="18" transform="rotate(-45 36 66)" fill="${a}"/><ellipse cx="38" cy="64" rx="16" ry="10" transform="rotate(-45 38 64)" fill="${b}"/>`,
  whisk: (a, b) => `<path d="M40 14h20v28H40z" fill="${b}"/><path d="M38 42h24l12 40q-24 10-48 0z" fill="${a}"/><path d="M44 46l-8 36M50 46v40M56 46l8 36" stroke="${b}" stroke-width="2.5"/>`,
  bowl: (a, b) => `<path d="M14 38h72q-2 40-36 40T14 38z" fill="${a}"/><ellipse cx="50" cy="38" rx="36" ry="9" fill="${b}"/><path d="M38 78h24v6H38z" fill="${a}"/>`,
  timer: (a, b) => `<path d="M26 14h48v8H26zM26 78h48v8H26z" fill="${b}"/><path d="M32 22h36q0 18-13 28 13 10 13 28H32q0-18 13-28-13-10-13-28z" fill="${a}"/><path d="M36 74q14-16 28 0v4H36zM40 34h20q-3 8-10 13-7-5-10-13z" fill="${b}"/>`,
  thermometer: (a, b) => `<path d="M44 16q6-6 12 0v44q8 4 8 12a14 14 0 0 1-28 0q0-8 8-12z" fill="${a}"/><circle cx="50" cy="72" r="8" fill="${b}"/><path d="M50 72V34" stroke="${b}" stroke-width="5" stroke-linecap="round"/><path d="M60 26h10M60 36h7M60 46h10" stroke="${a}" stroke-width="3" stroke-linecap="round"/>`,
  box: (a, b) => `<path d="M18 40h64v44H18z" fill="${a}"/><path d="M14 28h72v14H14z" fill="${a}"/><path d="M14 40h72v4H14z" opacity=".2"/><path d="M44 28h12v56H44z" fill="${b}"/><path d="M50 28q-22-4-16-14 8-6 16 14 8-20 16-14 6 10-16 14z" fill="${b}"/>`,
  towel: (a, b) => `<path d="M24 16h52v64H24z" fill="${a}"/><path d="M24 26h52M24 32h52M24 66h52M24 72h52" stroke="${b}" stroke-width="3"/><path d="M27 80v7M35 80v7M43 80v7M51 80v7M59 80v7M67 80v7M73 80v7" stroke="${b}" stroke-width="2"/>`,
  cozy: (a, b) => `<path d="M18 82q-2-54 32-54t32 54z" fill="${a}"/><circle cx="50" cy="22" r="9" fill="${b}"/><path d="M20 62q6-8 12 0t12 0 12 0 12 0 12 0" fill="none" stroke="${b}" stroke-width="4"/><path d="M18 76h64" stroke="${b}" stroke-width="5"/>`,
  card: (a, b) => `<path d="M12 28h76v48H12z" fill="${a}"/><path d="M12 38h76v7H12z" fill="${b}"/><path d="M22 58h26M22 66h16" stroke="${b}" stroke-width="4" stroke-linecap="round"/>`,
  pouch: (a, b) => `<path d="M28 22h44l6 58q-28 8-56 0z" fill="${a}"/><path d="M28 14h44v10H28z" fill="${b}"/><circle cx="50" cy="54" r="12" fill="${b}"/>`,
  book: (a, b) => `<path d="M24 16h48q6 0 6 6v58q0 6-6 6H24z" fill="${a}"/><path d="M24 16h8v70h-8z" opacity=".25"/><path d="M42 32h26v16H42z" fill="${b}"/><path d="M30 78h48" stroke="${b}" stroke-width="3"/>`,
};

const pictures = new Map();
function pictureOf(look) {
  if (!pictures.has(look)) {
    const [shape, first, second] = look.split(":");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${SHAPES[shape](first, second)}</svg>`;
    pictures.set(look, `data:image/svg+xml,${encodeURIComponent(svg)}`);
  }
  return pictures.get(look);
}
/** The small parts that every screen is made of. All text goes in as text. */
const make = (tag, props = {}, ...children) => {
  const { aria = {}, ...rest } = props;
  const element = Object.assign(document.createElement(tag), rest);
  for (const [name, value] of Object.entries(aria)) element.setAttribute(`aria-${name}`, value);
  element.append(...children.flat().filter((child) => child !== undefined && child !== null && child !== false && child !== ""));
  return element;
};

const run = window.run;
const plural = (count, one, more = `${one}s`) => `${Number(count).toLocaleString("en-US")} ${count === 1 ? one : more}`;
const dollars = (value) => (/^-?[\d.,]+$/.test(value) ? `$${value}` : value);
const picture = (look, className = "picture") => make("img", { src: pictureOf(look), alt: "", className, width: 100, height: 100 });
const badge = (kind, words) => make("span", { className: `badge ${kind}` }, words);

const heading = (title, ...text) => make("header", { className: "heading" }, make("h1", { tabIndex: -1 }, title), text.map((words) => make("p", {}, words)));

/** A table in a box of its own, so that a wide one scrolls without moving the page. */
function dataTable({ label, columns, rows, className = "" }) {
  const head = make("tr", {}, columns.map(({ name, isNumber }) => make("th", { scope: "col", className: isNumber ? "number" : "" }, name)));
  const box = make("div", { className: `table-box ${className}`, tabIndex: 0, role: "region" }, make("table", {}, make("thead", {}, head), make("tbody", {}, rows)));
  box.setAttribute("aria-label", label);
  return box;
}

/** Two or more buttons of which one is on. */
function choice(label, options, start, onPick) {
  const buttons = options.map(([value, words]) => make("button", { type: "button", onclick: () => pick(value) }, words));
  const pick = (value) => {
    buttons.forEach((button, place) => button.setAttribute("aria-pressed", String(options[place][0] === value)));
    onPick(value);
  };
  const element = make("div", { className: "choice", role: "group", aria: { label } }, buttons);
  return { element, start: () => pick(start), pick };
}

const RUNS = [["first", "First check"], ["after", "After the fixes"]];

/** The new shop's description, built from its clean layout tags only. */
function description(markup) {
  const holder = make("div", { className: "description" });
  const copy = (from, to) => {
    for (const node of from.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) to.append(node.data);
      else if (node.nodeName === "IMG") to.append(make("span", { className: "quiet" }, "(picture from the old shop, to be replaced)"));
      else if (["P", "BR", "B", "DIV"].includes(node.nodeName)) {
        const part = document.createElement(node.nodeName);
        to.append(part);
        copy(node, part);
      } else if (node.nodeName === "A") {
        const link = make("span", { className: "link-text", title: node.getAttribute("href") });
        to.append(link);
        copy(node, link);
      } else copy(node, to);
    }
  };
  copy(new DOMParser().parseFromString(markup, "text/html").body, holder);
  return holder;
}
const LEVELS = [["fix", "Fix first", "These stop the move."], ["ask", "Question for the owner", "The move can go on, and the owner decides."], ["note", "Good to know", "Nothing to do."]];

/** Short headings for the kinds of problems. The sentences below them are the tool's own. */
const KINDS = {
  "damaged-code": "A product code turned into a date", garbled: "Broken letters in a name", "lost-zero": "A barcode lost its first zero", "no-price": "A price that isn’t a number",
  "sku-twice": "One code on two products", "too-many-options": "Too many choices for Shopify", "customer-email": "A customer without an email address", "customer-email-twice": "Two customers, one email address",
  "gift-card": "A gift certificate", "number-gaps": "Numbers missing in the list", "old-picture-in-text": "A picture that would vanish", "old-link-in-text": "A link that would break", picture: "A picture file is missing",
  "price-zero": "A price of zero", "same-name": "Two products with one name", "sku-made": "Sizes and colors that shared one code", "stock-below-zero": "Less than nothing in stock",
  "stock-not-split": "One stock number for all sizes", "trade-above-retail": "Trade buyers would pay more", "options-joined": "Two choices joined into one", "customer-zip": "ZIP codes without their first zero",
  "description-cleaned": "Junk code in a description", "no-description": "No description", "not-on-sale": "Hidden in the old shop, hidden in the new one", "pictures-not-used": "Pictures nobody uses",
};
const byNumber = new Map(run.products.map((product) => [product.number, product]));

/* The old shop: the export as it came */

const COLUMN_OF = { price: "Price", title: "Name", sku: "SKU", barcode: "UPC", description: "Details", picture: "Image URL", "Trade price": "bToBPrice", active: "Active", options: "Attributes4" };
const FILES = [["products", "Products"], ["customers", "Customers"], ["orders", "Orders"], ["order-lines", "What was in each order"], ["old-addresses", "Old addresses"]];

function wrongCells() {
  const cells = new Map();
  for (const { level, field, number, code, message } of run.first.found) {
    if (level !== "fix" || !COLUMN_OF[field]) continue;
    const numbers = code === "sku-twice" ? run.first.found.find((item) => item.code === code).value.split(", ") : [number];
    numbers.forEach((one) => cells.set(`${one}/${COLUMN_OF[field]}`, message));
  }
  return cells;
}

function oldShopView(go) {
  const marked = wrongCells();
  const place = make("div");
  const show = (name) => {
    const { columns, rows, all } = run.files[name];
    const cell = (value, column, row) => {
      const message = name === "products" && marked.get(`${row[0]}/${columns[column]}`);
      return make("td", { className: message ? "wrong" : "" }, message ? make("button", { type: "button", title: message, onclick: () => go("found") }, value, make("span", { className: "for-ears" }, `, ${message}`)) : value);
    };
    const drawn = rows.map((row) => make("tr", {}, row.map((value, column) => cell(value, column, row))));
    const more = all > rows.length ? `The first ${rows.length} of ${all} rows.` : `All ${all} rows.`;
    place.replaceChildren(make("p", { className: "quiet" }, more, name === "products" ? " The marked cells stop the move. Press one to see why." : "", name === "customers" ? " Passwords are never copied, not even here." : ""),
      dataTable({ label: FILES.find(([key]) => key === name)[1], columns: columns.map((column) => ({ name: column })), rows: drawn, className: "raw" }));
  };
  const files = choice("Which file", FILES.map(([name, words]) => [name, `${words} (${run.files[name].all})`]), "products", show);
  files.start();
  return [heading("What the old shop gave us", "Five plain files, saved before the old system closes. Years of typing are in them, mistakes included."), files.element, place];
}

/* What was found */

const firstNumbers = (items) => [...new Set(items.map(({ number }) => number).filter(Boolean))];

function foundGroup(items, isOpen, openProduct) {
  const [{ code, level }] = items;
  const one = (item) => {
    const product = byNumber.get(item.number);
    const name = product ? product.after.title : item.number ? `Customer ${item.number}` : "The whole file";
    const canOpen = product && make("button", { type: "button", className: "small", onclick: () => openProduct(item.number) }, "Before and after");
    return make("li", {}, product ? picture(product.look, "thumb") : make("span", { className: "thumb" }),
      make("div", {}, make("strong", {}, name), make("p", {}, item.message), item.value && make("p", { className: "quiet" }, "In the export: ", make("code", {}, item.value.slice(0, 160)))), canOpen);
  };
  const names = firstNumbers(items).map((number) => byNumber.get(number)?.after.title).filter(Boolean);
  const inShort = names.length ? `${names.slice(0, 2).join(", ")}${names.length > 2 ? ` and ${names.length - 2} more` : ""}` : "";
  return make("details", { open: isOpen, className: `finding ${level}` },
    make("summary", {}, make("span", { className: "finding-name" }, KINDS[code] ?? code), make("span", { className: "quiet" }, inShort), make("span", { className: "finding-count" }, String(items.length))),
    make("ul", {}, items.map(one)));
}

function foundView(go, openProduct) {
  const place = make("div", { className: "stack" });
  const show = (name) => {
    const { found, ready } = run[name];
    const count = (level) => found.filter((item) => item.level === level).length;
    const answer = ready ? "Ready to load. Nothing has to be fixed first." : `Not ready yet. ${plural(count("fix"), "thing has", "things have")} to be fixed first.`;
    place.replaceChildren(
      make("div", { className: `answer ${ready ? "good" : "bad"}`, role: "status" }, make("strong", {}, answer), make("span", {}, `${plural(count("ask"), "question")} for the owner, ${plural(count("note"), "thing")} good to know.`)),
      ...LEVELS.map(([level, title, words]) => {
        const kinds = groupBy(found.filter((item) => item.level === level));
        if (kinds.size === 0) return "";
        return make("section", { className: "level" }, make("h2", {}, badge(level, title), make("span", { className: "quiet" }, words)), [...kinds.values()].sort((a, b) => a.length - b.length).map((items) => foundGroup(items, level === "fix", openProduct)));
      }).filter(Boolean));
  };
  const runs = choice("Which check", RUNS, "first", show);
  runs.start();
  return [heading("What the check found", "Every row is read before anything moves. The owner corrected the first six and the check ran again."), runs.element, place];
}

function groupBy(items) {
  const groups = new Map();
  for (const item of items) groups.set(item.code, [...(groups.get(item.code) ?? []), item]);
  return groups;
}

/* Before and after */

const isFixed = (number) => run.first.found.some((item) => item.level === "fix" && (item.number === number || (item.code === "sku-twice" && item.value.split(", ").includes(number))));
const fact = (name, value, className = "") => make("div", {}, make("dt", {}, name), make("dd", { className }, value));

function beforeCard({ number, look, before }) {
  const options = before.options.map(([name, values]) => fact(name, make("code", {}, values)));
  return make("article", { className: "side old" }, make("h2", {}, "In the old shop"),
    make("div", { className: "side-top" }, picture(look), make("div", {}, make("h3", {}, before.name), make("p", { className: "price" }, dollars(before.price), before.list && make("s", {}, dollars(before.list))))),
    make("pre", { aria: { label: "Description" } }, before.details || "(empty)"),
    make("dl", {}, fact("Product number", number), fact("Code", before.sku), before.barcode && fact("Barcode", before.barcode), fact("Stock", before.stock || "(empty)"), before.trade && fact("Trade price", dollars(before.trade)), fact("Where it stood", before.groups.join(" and ")), options,
      fact("Address", make("code", {}, before.address))));
}

function afterCard({ look, after }, openLink) {
  const { versions, options } = after;
  const prices = versions.map(({ price }) => Number(price));
  const range = Math.min(...prices) === Math.max(...prices) ? dollars(versions[0].price) : `$${Math.min(...prices).toFixed(2)} to $${Math.max(...prices).toFixed(2)}`;
  const rows = versions.map((version) => make("tr", {}, make("td", {}, version.choice.join(", ")), make("td", {}, make("code", {}, version.sku)), make("td", { className: "number" }, dollars(version.price)), make("td", { className: "number" }, version.stock || "to count")));
  const single = versions[0];
  return make("article", { className: "side new" }, make("h2", {}, "In the new shop"),
    make("div", { className: "side-top" }, picture(look), make("div", {}, make("h3", {}, after.title), make("p", { className: "price" }, range, single.compare && make("s", {}, dollars(single.compare))))),
    after.description ? description(after.description) : make("p", { className: "quiet" }, "No description yet. It is on the owner’s list."),
    options.length > 0 && dataTable({ label: "Versions", columns: [{ name: options.join(", ") }, { name: "Code" }, { name: "Price", isNumber: true }, { name: "Stock", isNumber: true }], rows }),
    make("dl", {}, options.length === 0 && [fact("Code", single.sku), single.barcode && fact("Barcode", single.barcode), fact("Stock", single.stock || "not counted")], fact("Weight", single.grams ? `${single.grams} g` : "none"), fact("Collection", after.collection), after.tags && fact("Tag", after.tags),
      fact("Address", make("code", {}, `/products/${after.handle}`))),
    openLink);
}

function productsView(go, openProduct, tryLink) {
  let shown = "all";
  let words = "";
  const list = make("ul", { className: "product-list" });
  const count = make("p", { className: "quiet", role: "status" });
  const place = make("div", { className: "product-place", tabIndex: -1 });
  const fits = ({ number, after }) => (shown === "all" || isFixed(number)) && `${after.title} ${number}`.toLowerCase().includes(words);

  const draw = () => {
    const found = run.products.filter(fits);
    count.textContent = found.length ? plural(found.length, "product") : "Nothing fits. Try fewer letters.";
    list.replaceChildren(...found.map((product) => {
      const button = make("button", { type: "button", onclick: () => open(product.number) }, picture(product.look, "thumb"), make("span", {}, product.after.title), isFixed(product.number) && badge("good", "Fixed"));
      button.dataset.number = product.number;
      button.setAttribute("aria-current", String(product.number === current));
      return make("li", {}, button);
    }));
  };
  let current = "102";
  const open = (number) => {
    current = number;
    const product = byNumber.get(number);
    list.querySelectorAll("button").forEach((button) => button.setAttribute("aria-current", String(button.dataset.number === number)));
    const seen = [...run.first.found, ...run.after.found].filter((item, place, all) => (item.number === number || (item.code === "sku-twice" && item.value.split(", ").includes(number))) && all.findIndex(({ code, message }) => code === item.code && message === item.message) === place);
    place.replaceChildren(
      make("div", { className: "sides" }, beforeCard(product), afterCard(product, make("button", { type: "button", onclick: () => tryLink(product.before.address) }, "Try its old address"))),
      seen.length > 0 && make("section", { className: "seen" }, make("h2", {}, "What the check said about it"), make("ul", {}, seen.map((item) => make("li", {}, badge(item.level, LEVELS.find(([level]) => level === item.level)[1]), make("span", {}, item.message))))));
  };
  const search = make("input", { id: "find-product", type: "search", autocomplete: "off", oninput: () => { words = search.value.trim().toLowerCase(); draw(); } });
  const filter = choice("Which products", [["all", `All ${run.products.length}`], ["fixed", "Fixed first"]], "all", (value) => { shown = value; draw(); });
  filter.start();
  open(current);
  return {
    elements: [heading("Before and after, product by product", "The same product in the old export and in the file that goes into Shopify."),
      make("div", { className: "with-list" }, make("div", { className: "list-side" }, make("label", { htmlFor: "find-product" }, "Find a product"), search, filter.element, count, list), place)],
    open: (number) => { search.value = words = ""; filter.pick("all"); open(number); list.querySelector(`[data-number="${number}"]`)?.scrollIntoView({ block: "nearest", inline: "center" }); },
  };
}

/* Old orders */

const day = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });

function ordersView() {
  const list = make("ul", { className: "order-list" });
  const count = make("p", { className: "quiet", role: "status" });
  const place = make("article", { className: "order", tabIndex: -1 });
  const search = make("input", { id: "find-order", type: "search", autocomplete: "off", oninput: () => draw() });
  let current;

  const open = (order, isOwnChoice) => {
    current = order;
    list.querySelectorAll("button").forEach((button) => button.setAttribute("aria-current", String(button.dataset.number === order.number)));
    const rows = order.lines.map(([pieces, name, sku, price]) => make("tr", {}, make("td", { className: "number" }, pieces), make("td", {}, name), make("td", {}, make("code", {}, sku)), make("td", { className: "number" }, dollars(price))));
    place.replaceChildren(make("h2", {}, `Order ${order.number}`), make("dl", {}, fact("Date", day.format(new Date(order.date))), fact("Customer", order.name), fact("Email", order.email), fact("Status", order.status), order.note && fact("Note", order.note)),
      dataTable({ label: "What was in the order", columns: [{ name: "Pieces", isNumber: true }, { name: "Product" }, { name: "Code" }, { name: "Each", isNumber: true }], rows }),
      make("p", { className: "order-total" }, "Total ", make("strong", {}, dollars(order.total))));
    if (isOwnChoice && matchMedia("(max-width: 860px)").matches) place.scrollIntoView({ block: "start" });
  };
  const draw = () => {
    const words = search.value.trim().toLowerCase().split(/\s+/);
    const found = run.orders.filter((order) => {
      const text = `${order.number} ${order.name} ${order.email} ${order.date} ${order.lines.map(([, name]) => name).join(" ")}`.toLowerCase();
      return words.every((word) => text.includes(word));
    }).reverse();
    count.textContent = found.length ? plural(found.length, "order") : "No order fits. Try a name, a number or a product.";
    list.replaceChildren(...found.slice(0, 40).map((order) => {
      const button = make("button", { type: "button", onclick: () => open(order, true) }, make("strong", {}, order.name), make("span", {}, dollars(order.total)), make("span", { className: "quiet" }, `${order.number}, ${day.format(new Date(order.date))}`));
      button.dataset.number = order.number;
      button.setAttribute("aria-current", String(order === current));
      return make("li", {}, button);
    }));
    if (found.length && !found.includes(current)) open(found[0]);
  };
  draw();
  const facts = Object.fromEntries(run.facts);
  return [heading("Old orders stay where you can find them", `${facts.Orders} orders worth $${facts["Sum of all orders"]}, saved in a folder that opens on any computer. The column ${run.secret} was left behind for safety.`),
    make("div", { className: "with-list" }, make("div", { className: "list-side" }, make("label", { htmlFor: "find-order" }, "Find a name, a number or a product"), search, count, list), place)];
}

/* The totals */

const COUNT_NOTES = {
  "Pieces in stock": "The old shop keeps one number for all sizes of a product. Those pieces are on a list, to be counted for each size.",
  Customers: "One has no email address and one was in the list twice. Both stay in the saved records.",
};

function totalsView() {
  const place = make("div", { className: "stack" });
  const show = (name) => {
    const { counts, same, different, ready, files } = run[name];
    const rows = counts.map(({ name: what, old, new: now, left, ok }) => make("tr", {},
      make("th", { scope: "row" }, what, left !== "0" && name === "after" && COUNT_NOTES[what] && make("small", {}, COUNT_NOTES[what])),
      make("td", { className: "number" }, old), make("td", { className: "number" }, now), make("td", { className: left === "0" ? "number quiet" : "number" }, left), make("td", {}, badge(ok ? "good" : "fix", ok ? "Adds up" : "Does not add up"))));
    const products = counts.find(({ name: what }) => what === "Products");
    place.replaceChildren(
      make("div", { className: `answer ${ready ? "good" : "bad"}`, role: "status" }, make("strong", {}, ready ? `All ${products.new} products made it, every field the same.` : `${products.left} products can’t go yet, and the count says so.`),
        make("span", {}, `The new files were read back and ${plural(same, "product")} compared with the export, field by field. ${different ? `${different} differ.` : "None differ."}`)),
      dataTable({ label: "The totals", className: "totals", columns: [{ name: "What was counted" }, { name: "Old shop", isNumber: true }, { name: "New files", isNumber: true }, { name: "Left out", isNumber: true }, { name: "Answer" }], rows }),
      make("section", {}, make("h2", {}, "The files that go into the new shop"), make("ul", { className: "files" }, files.map((file) => make("li", {}, make("code", {}, file.name), make("span", { className: "quiet" }, `${plural(file.rows, "row")}, ${Math.max(1, Math.round(file.size / 1000))} KB`))))));
  };
  const runs = choice("Which check", RUNS, "after", show);
  runs.start();
  return [heading("Nothing went missing", "Old shop on one side, new files on the other. What is left out has to be named, or the sum does not add up."), runs.element, place];
}
/** Old addresses. The new shop answers in two ways: its list of redirects, and the piece on the page that says not found. */
const oldRoot = new URL(run.oldSite);

/** Runs the piece the tool wrote, with a pretend window that only notes where it wants to go. */
function askThePiece(address) {
  let target;
  window.oldLinkPiece({ location: { pathname: address.pathname, search: address.search, replace: (to) => { target ??= to; } } });
  return target;
}

function readAddress(typed) {
  const words = typed.trim().replace(/^(?=(www\.)?oakumtea\.example)/i, "https://");
  try {
    return new URL(words, words.startsWith("/") ? oldRoot.origin : oldRoot);
  } catch {
    return undefined;
  }
}

const redirects = new Map(Object.entries(run.links.redirects).map(([old, now]) => [old.toLowerCase(), now]));

/** Where an old address leads: { target, how } or { why }. */
function follow(typed) {
  const address = readAddress(typed);
  if (!address) return { why: "This can’t be read as a web address." };
  if (address.hostname.replace(/^www\./, "") !== oldRoot.hostname.replace(/^www\./, "")) return { why: "This address is on another website." };
  const target = redirects.get(address.pathname.toLowerCase());
  if (target) return { target, how: "It is in the list of redirects that was loaded into the new shop." };
  const found = askThePiece(address);
  if (found) return { target: found, how: "Shopify’s own redirects may skip a question mark. A small piece on the not found page reads the number and opens the right page." };
  const plain = (old) => old.replace(oldRoot.origin, "").toLowerCase();
  const listed = [...run.links.unmatched.map(([old, why]) => [old, why]), ...run.links.refused.map(([old, , why]) => [old, why])].find(([old]) => plain(old) === (address.pathname + address.search).toLowerCase());
  return { why: listed ? listed[1] : "This address was never in the old shop’s list, so the visitor gets the page that says not found." };
}

function landingPage(target) {
  const handle = target.split("/").pop();
  const bar = make("p", { className: "browser-bar" }, `oakumtea.example${target}`);
  const product = run.products.find(({ after }) => target === `/products/${after.handle}`);
  if (product) {
    const { after, look } = product;
    const choices = [...new Set(after.versions.map(({ choice: values }) => values[0]))].filter(Boolean);
    return make("div", { className: "browser" }, bar, make("div", { className: "shop-page" }, picture(look),
      make("div", {}, make("h2", {}, after.title), make("p", { className: "price" }, dollars(after.versions[0].price)), choices.length > 0 && make("p", { className: "chips" }, choices.map((value) => make("span", {}, value))), description(after.description))));
  }
  const name = run.collections[target];
  if (name) {
    const inside = run.products.filter(({ after }) => after.collection === name || after.tags.split(", ").includes(name));
    return make("div", { className: "browser" }, bar, make("div", { className: "shop-shelf" }, make("h2", {}, name), make("ul", {}, inside.map(({ look, after }) => make("li", {}, picture(look), make("span", {}, after.title))))));
  }
  const title = handle[0].toUpperCase() + handle.slice(1);
  return make("div", { className: "browser" }, bar, make("div", { className: "shop-shelf" }, make("h2", {}, title), make("p", {}, "A page with words, not a product. It is on the list of pages to make in the new shop before the links are loaded.")));
}

const SAMPLES = [["A product", "Smoked-Lapsang-3p104.htm"], ["With a question mark", "viewPrd.asp?idproduct=149"], ["A category", "Teapots-c8.htm"], ["An old page", "/shipping.html"], ["The basket", "viewCart.asp"], ["Long gone", "Pu-erh-Cake-3p109.htm"]];

function linksView() {
  const input = make("input", { id: "old-address", type: "text", autocomplete: "off", spellcheck: false });
  const result = make("div", { className: "landing", role: "status" });
  const show = (typed) => {
    input.value = typed;
    const { target, how, why } = follow(typed);
    result.replaceChildren(...[
      make("div", { className: "trip" },
        make("div", { className: "stop old" }, make("span", {}, "Old address"), make("code", {}, readAddress(typed)?.href.replace("https://", "") ?? typed)),
        make("div", { className: target ? "stop new" : "stop none" }, make("span", {}, target ? "Now leads to" : "No new page"), target ? make("code", {}, `oakumtea.example${target}`) : make("p", {}, why))),
      target && make("p", { className: "quiet" }, how), target && landingPage(target)].filter(Boolean));
  };
  const form = make("form", { className: "address-form", onsubmit: (event) => { event.preventDefault(); show(input.value); } },
    make("label", { htmlFor: "old-address" }, "An address from the old shop"), make("div", {}, input, make("button", { type: "submit", className: "main" }, "Follow it")));
  const samples = make("p", { className: "samples" }, make("span", { className: "quiet" }, "Or pick one: "), SAMPLES.map(([name, address]) => make("button", { type: "button", className: "small", onclick: () => show(address) }, name)));

  const all = [...Object.entries(run.links.redirects), ...Object.entries(run.links.question)];
  const lost = [...run.links.refused.map(([old, , why]) => [old, why]), ...run.links.unmatched].map(([old, why]) => [old.replace(oldRoot.origin, ""), why]);
  const row = (old, now, isLost) => make("tr", {}, make("td", {}, make("button", { type: "button", className: "as-link", onclick: () => { show(old); form.scrollIntoView({ block: "start" }); } }, old)), make("td", { className: isLost ? "quiet" : "" }, isLost ? now : make("code", {}, now)));
  const table = dataTable({ label: "All old addresses", columns: [{ name: "Old address" }, { name: "New address, or why there is none" }], rows: [...lost.map(([old, why]) => row(old, why, true)), ...all.map(([old, now]) => row(old, now))], className: "links-table" });
  show(SAMPLES[0][1]);
  return {
    elements: [heading("Old links still work", `${plural(all.length, "old address leads", "old addresses lead")} to the right page, so searches, bookmarks and printed cards keep bringing people. ${plural(lost.length, "address has", "addresses have")} no new page, with the reason.`),
      form, samples, result, make("section", {}, make("h2", {}, "All of them"), table)],
    show,
  };
}
{
  const VIEWS = [["old", "The old shop"], ["found", "Problems found"], ["products", "Before and after"], ["links", "Old links"], ["orders", "Old orders"], ["totals", "The totals"]];
  const place = make("main", { id: "main" });
  const go = (name, isOwnChoice = true) => {
    for (const [key] of VIEWS) screens[key].hidden = key !== name;
    tabs.forEach((tab) => tab.setAttribute("aria-current", tab.dataset.view === name ? "page" : "false"));
    tabs.find((tab) => tab.dataset.view === name).scrollIntoView({ block: "nearest", inline: "center" });
    place.scrollTop = 0;
    if (isOwnChoice) screens[name].querySelector("h1").focus({ preventScroll: true });
  };
  const openProduct = (number) => {
    products.open(number);
    go("products");
  };
  const tryLink = (address) => {
    links.show(address);
    go("links");
  };
  const products = productsView(go, openProduct, tryLink);
  const links = linksView();
  const contents = { old: () => oldShopView(go), found: () => foundView(go, openProduct), products: () => products.elements, links: () => links.elements, orders: ordersView, totals: totalsView };
  const screens = Object.fromEntries(VIEWS.map(([name]) => [name, make("section", { className: `screen ${name}`, hidden: true }, contents[name]())]));
  const tabs = VIEWS.map(([name, words]) => {
    const tab = make("button", { type: "button", onclick: () => go(name) }, words);
    tab.dataset.view = name;
    return tab;
  });
  place.append(...Object.values(screens));
  document.body.append(make("header", { className: "top" }, make("p", {}, make("strong", {}, run.shop), " ", make("span", { className: "quiet" }, "moves to Shopify")), make("nav", { aria: { label: "Parts of the move" } }, tabs)), place);

  demoLink.onGo((name) => go(name in screens ? name : "products", false));
  go("products", false);
  demoLink.ready();
}
