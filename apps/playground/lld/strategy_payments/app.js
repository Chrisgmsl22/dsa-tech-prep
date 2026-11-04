"use strict";

const SOURCE = `"""01 — Strategy — minimal demo.

Rules for this file:
  - 40 lines or fewer. This is not an app.
  - No prints. \`test_strategy.py\` is how you check it.
  - Real names from the shared domain (see \`lld/README.md\` section 6),
    never \`ConcreteStrategyA\`. A fake name hides whether you understood it.
"""

from abc import ABC, abstractmethod


# TODO: write the smallest code that shows the shape of Strategy.

# Context of a cafeteria, we can handle different payment versions
# Since python does not offer us interfaces OOTB, we will use the abc library (abstrace base class)

# first, we define the interface contract
class IPaymentStrategy(ABC):
    @abstractmethod
    def make_payment(self, amount: int) -> str:
        pass


# Credit card payment
class CreditCardPayment(IPaymentStrategy):
    
    def __init__(self, card_number: str) -> None:
        self.card_number =  card_number

    def make_payment(self, amount: int) -> str:
        return f"Making a {amount} payment with card number: {self.card_number}"


class PayPalPayment(IPaymentStrategy):
    def __init__(self, acct_num: str) -> None:
        self.acct_num = acct_num
    
    def make_payment(self, amount: int) -> str:
        return f"Making a {amount} payment with {self.acct_num} Paypal account"

class CryptoPayment(IPaymentStrategy):
    def __init__(self, wallet_addr: str) -> None:
        self.wallet_addr = wallet_addr
    
    def make_payment(self, amount: int) -> str:
        return f"Making a {amount} payment with {self.wallet_addr} Cyrpto acct"

# Now we need a context class
# Context class
class Checkout:
    def __init__(self, payment_strategy: IPaymentStrategy) -> None:
        self.payment_strategy = payment_strategy
    
    def pay(self, amount: int) -> str:
        return self.payment_strategy.make_payment(amount)
    
## The pattern here is that Checkout can use a new payment method without changes to its own code. The client chooses the behavior; Checkout uses it through the shared interface`;

const STRATEGIES = {
  card: { name: "CreditCardPayment", label: "Credit card", reference: "•••• 4242", create: 'CreditCardPayment("•••• 4242")', result: (amount) => `Making a ${amount} payment with card number: •••• 4242` },
  paypal: { name: "PayPalPayment", label: "PayPal", reference: "student@example.com", create: 'PayPalPayment("student@example.com")', result: (amount) => `Making a ${amount} payment with student@example.com Paypal account` },
  crypto: { name: "CryptoPayment", label: "Crypto", reference: "0xA1B2…C3D4", create: 'CryptoPayment("0xA1B2…C3D4")', result: (amount) => `Making a ${amount} payment with 0xA1B2…C3D4 Cyrpto acct` },
};
const AMOUNT = 100;
const $ = (id) => document.getElementById(id);
const el = {
  strategy: $("strategy"), play: $("play"), step: $("step"), reset: $("reset"), speed: $("speed"),
  count: $("step-count"), status: $("status"), code: $("code-line"), explanation: $("explanation"),
  source: $("source-code"), diagram: $("diagram"), client: $("client-node"), checkout: $("checkout-node"),
  clientState: $("client-state"), checkoutState: $("checkout-state"), edgeCreate: $("edge-create"),
  edgeInject: $("edge-inject"), edgeDelegate: $("edge-delegate"), edgeReturnStrategy: $("edge-return-strategy"),
  edgeReturnClient: $("edge-return-client"), labelCreate: $("label-create"), labelInject: $("label-inject"),
  labelDelegate: $("label-delegate"), labelReturn: $("label-return"),
};
const strategyNodes = Object.fromEntries(["card", "paypal", "crypto"].map((key) => [key, $(`${key}-node`)]));
const strategyStates = Object.fromEntries(["card", "paypal", "crypto"].map((key) => [key, $(`${key}-state`)]));
let frames = [];
let current = 0;
let timer = null;
let playing = false;
let mobileLayout = false;

function buildFrames() {
  const key = el.strategy.value;
  const strategy = STRATEGIES[key];
  return [
    { active: "create", status: `The client creates ${strategy.name}.`, code: `payment_strategy = ${strategy.create}`, explanation: `The client chooses one concrete object. ${strategy.name} owns the payment behavior.` },
    { active: "inject", status: "The client passes that object reference into Checkout.", code: "checkout = Checkout(payment_strategy)", explanation: "Checkout stores the selected object in payment_strategy. It does not need to know the concrete class name." },
    { active: "call", status: "The caller asks Checkout to pay 100.", code: "result = checkout.pay(100)", explanation: "The caller speaks to Checkout. The selected strategy stays behind the context." },
    { active: "delegate", status: `${strategy.name} receives make_payment(100) from Checkout.`, code: "return self.payment_strategy.make_payment(amount)", explanation: "Checkout delegates through its stored reference. There is no extra runtime call to the interface." },
    { active: "return", status: "The result string returns through Checkout to the caller.", code: `return ${JSON.stringify(strategy.result(AMOUNT))}`, explanation: "Checkout returns the value from the selected strategy. This example models a string result, not a real transfer." },
  ];
}

function setMobileLayout(mobile) {
  if (mobile === mobileLayout && el.diagram.dataset.layout) return;
  mobileLayout = mobile;
  el.diagram.dataset.layout = mobile ? "mobile" : "desktop";
  if (!mobile) {
    el.diagram.setAttribute("viewBox", "0 0 1000 600");
    el.client.setAttribute("transform", "translate(40 250)");
    el.checkout.setAttribute("transform", "translate(390 235)");
    strategyNodes.card.setAttribute("transform", "translate(700 180)");
    strategyNodes.paypal.setAttribute("transform", "translate(700 300)");
    strategyNodes.crypto.setAttribute("transform", "translate(700 420)");
    $("interface-node").setAttribute("transform", "translate(700 35)");
    $("implements-card").setAttribute("d", "M960 80 H980 V220 H960");
    $("implements-paypal").setAttribute("d", "M960 80 H990 V340 H960");
    $("implements-crypto").setAttribute("d", "M960 80 H980 V460 H960");
    $("legend").setAttribute("transform", "translate(40 535)");
    $("legend-runtime").setAttribute("transform", "translate(245 0)");
    return;
  }
  el.diagram.setAttribute("viewBox", "0 0 460 980");
  el.client.setAttribute("transform", "translate(120 610)");
  el.checkout.setAttribute("transform", "translate(120 770)");
  strategyNodes.card.setAttribute("transform", "translate(90 210)");
  strategyNodes.paypal.setAttribute("transform", "translate(90 350)");
  strategyNodes.crypto.setAttribute("transform", "translate(90 490)");
  $("interface-node").setAttribute("transform", "translate(90 20)");
  $("implements-card").setAttribute("d", "M300 110 H385 V250 H350");
  $("implements-paypal").setAttribute("d", "M320 110 H400 V390 H350");
  $("implements-crypto").setAttribute("d", "M340 110 H415 V530 H350");
  $("legend").setAttribute("transform", "translate(50 915)");
  $("legend-runtime").setAttribute("transform", "translate(0 30)");
}

function updateLayout() {
  setMobileLayout(window.matchMedia("(max-width: 900px)").matches);
  const targets = mobileLayout
    ? { card: 250, paypal: 390, crypto: 530 }
    : { card: 220, paypal: 340, crypto: 460 };
  const target = targets[el.strategy.value];
  if (mobileLayout) {
    el.edgeCreate.setAttribute("d", `M310 635 C425 620 425 ${target} 350 ${target}`);
    el.edgeInject.setAttribute("d", "M215 720 V770");
    el.edgeDelegate.setAttribute("d", `M320 820 C430 820 430 ${target + 40} 350 ${target + 40}`);
    el.edgeReturnStrategy.setAttribute("d", `M350 ${target + 48} C430 ${target + 48} 430 835 320 835`);
    el.edgeReturnClient.setAttribute("d", "M215 770 V720");
    el.labelCreate.setAttribute("x", "375"); el.labelCreate.setAttribute("y", "590");
    el.labelInject.setAttribute("x", "285"); el.labelInject.setAttribute("y", "752");
    el.labelDelegate.setAttribute("x", "375"); el.labelDelegate.setAttribute("y", "740");
    el.labelReturn.setAttribute("x", "375"); el.labelReturn.setAttribute("y", "740");
  } else {
    el.edgeCreate.setAttribute("d", `M230 267 C320 140 560 140 700 ${target}`);
    el.edgeInject.setAttribute("d", "M230 305 H390");
    el.edgeDelegate.setAttribute("d", `M590 270 C635 230 650 ${target} 700 ${target}`);
    el.edgeReturnStrategy.setAttribute("d", `M700 ${target + 12} C650 ${target + 65} 635 320 590 320`);
    el.edgeReturnClient.setAttribute("d", "M390 340 C330 390 300 390 230 340");
    el.labelCreate.setAttribute("x", "465"); el.labelCreate.setAttribute("y", "153");
    el.labelInject.setAttribute("x", "310"); el.labelInject.setAttribute("y", "292");
    el.labelDelegate.setAttribute("x", "645"); el.labelDelegate.setAttribute("y", "155");
    el.labelReturn.setAttribute("x", "645"); el.labelReturn.setAttribute("y", "400");
  }
}

function render() {
  updateLayout();
  const strategyKey = el.strategy.value;
  const strategy = STRATEGIES[strategyKey];
  const frame = frames[current];
  el.count.textContent = `STEP ${current + 1} / ${frames.length}`;
  el.status.textContent = frame.status;
  el.code.textContent = frame.code;
  el.explanation.textContent = frame.explanation;
  el.clientState.textContent = current === 0 ? `chooses ${strategy.label}` : "caller owns the flow";
  el.checkoutState.textContent = current < 1 ? "payment_strategy = ?" : `holds ${strategy.name}`;
  for (const [key, node] of Object.entries(strategyNodes)) {
    node.classList.toggle("selected", key === strategyKey);
    node.classList.toggle("chosen", key === strategyKey && current >= 0);
    strategyStates[key].textContent = key === strategyKey ? "selected object" : "implements contract";
  }
  el.client.classList.toggle("active", current === 0 || current === 1 || current === 2 || current === 4);
  el.checkout.classList.toggle("active", current >= 1);
  for (const edge of [el.edgeCreate, el.edgeInject, el.edgeDelegate, el.edgeReturnStrategy, el.edgeReturnClient]) edge.classList.remove("active");
  const activeEdges = {
    create: [el.edgeCreate], inject: [el.edgeInject], call: [el.edgeInject],
    delegate: [el.edgeDelegate], return: [el.edgeReturnStrategy, el.edgeReturnClient],
  }[frame.active];
  activeEdges.forEach((edge) => edge.classList.add("active"));
  el.labelCreate.textContent = mobileLayout ? "creates object" : "creates selected object";
  el.labelInject.textContent = mobileLayout ? (frame.active === "call" ? "pay(100)" : "passes ref") : (frame.active === "call" ? "pay(100)" : "passes reference");
  el.labelDelegate.textContent = "make_payment(100)";
  el.labelReturn.textContent = "result string";
  for (const [label, visible] of [[el.labelCreate, frame.active === "create"], [el.labelInject, frame.active === "inject" || frame.active === "call"], [el.labelDelegate, frame.active === "delegate"], [el.labelReturn, frame.active === "return"]]) label.style.display = mobileLayout && !visible ? "none" : "";
  el.step.disabled = current === frames.length - 1;
}

function clearTimer() {
  if (timer !== null) window.clearTimeout(timer);
  timer = null;
}
function scheduleNext() {
  clearTimer();
  if (!playing) return;
  timer = window.setTimeout(() => {
    timer = null;
    if (current < frames.length - 1) {
      current += 1;
      render();
    }
    if (current === frames.length - 1) stop();
    else scheduleNext();
  }, Number(el.speed.value));
}
function stop() {
  playing = false;
  clearTimer();
  el.play.textContent = "▶ Play";
}
function rebuild() {
  stop();
  frames = buildFrames();
  current = 0;
  render();
}

el.play.addEventListener("click", () => {
  if (playing) { stop(); return; }
  if (current === frames.length - 1) current = 0;
  playing = true;
  el.play.textContent = "Ⅱ Pause";
  render();
  scheduleNext();
});
el.step.addEventListener("click", () => {
  stop();
  if (current < frames.length - 1) { current += 1; render(); }
});
el.reset.addEventListener("click", rebuild);
el.strategy.addEventListener("change", rebuild);
el.speed.addEventListener("change", () => { if (playing) scheduleNext(); });
window.addEventListener("resize", () => { const previousLayout = mobileLayout; updateLayout(); if (previousLayout !== mobileLayout) render(); });
el.source.textContent = SOURCE;
rebuild();
