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
  card: {
    name: "CreditCardPayment",
    display: "Credit card",
    reference: "•••• 4242",
    detail: "Implements the shared contract",
    create: "CreditCardPayment(\"•••• 4242\")",
    result: (amount) => `Making a ${amount} payment with card number: •••• 4242`,
  },
  paypal: {
    name: "PayPalPayment",
    display: "PayPal",
    reference: "student@example.com",
    detail: "Implements the shared contract",
    create: "PayPalPayment(\"student@example.com\")",
    result: (amount) => `Making a ${amount} payment with student@example.com Paypal account`,
  },
  crypto: {
    name: "CryptoPayment",
    display: "Crypto",
    reference: "0xA1B2…C3D4",
    detail: "Implements the shared contract",
    create: "CryptoPayment(\"0xA1B2…C3D4\")",
    result: (amount) => `Making a ${amount} payment with 0xA1B2…C3D4 Cyrpto acct`,
  },
};

const $ = (id) => document.getElementById(id);
const els = {
  strategy: $("strategy"), amount: $("amount"), play: $("play"), step: $("step"),
  reset: $("reset"), speed: $("speed"), speedLabel: $("speed-label"),
  stepCount: $("step-count"), clientNode: $("client-node"), strategyNode: $("strategy-node"),
  checkoutNode: $("checkout-node"), choiceLink: $("link-choice"), injectLink: $("link-inject"),
  clientDetail: $("client-detail"), strategyName: $("strategy-name"),
  strategyDetail: $("strategy-detail"), checkoutDetail: $("checkout-detail"),
  callRow: $("call-row"), callBox: $("call-box"), callCode: $("call-code"),
  callDetail: $("call-detail"), result: $("result"), resultText: $("result-text"),
  status: $("status"), timeline: $("timeline"), sourceCode: $("source-code"),
};

let frames = [];
let current = 0;
let timer = null;

function amountValue() {
  const parsed = Math.floor(Number(els.amount.value));
  return Number.isFinite(parsed) && parsed > 0 ? Math.min(parsed, 999999) : 1;
}

function buildFrames() {
  const strategy = STRATEGIES[els.strategy.value];
  const amount = amountValue();
  const result = strategy.result(amount);
  return [
    { active: "client", chosen: false, injected: false, call: false, returned: false,
      status: `Client chooses ${strategy.name} and creates it.` },
    { active: "strategy", chosen: true, injected: false, call: false, returned: false,
      status: `The client creates ${strategy.create}. This object owns the payment behavior.` },
    { active: "checkout", chosen: true, injected: true, call: false, returned: false,
      status: `The client constructs Checkout with the strategy reference. Checkout stores it.` },
    { active: "checkout", chosen: true, injected: true, call: false, returned: false,
      status: `The caller invokes checkout.pay(${amount}). Checkout receives the amount.` },
    { active: "call", chosen: true, injected: true, call: true, returned: false,
      status: `Checkout delegates make_payment(${amount}) to its stored reference.` },
    { active: "strategy", chosen: true, injected: true, call: true, returned: true,
      status: `${strategy.name} makes the result string and returns it to Checkout.` },
    { active: "client", chosen: true, injected: true, call: true, returned: true,
      status: `Checkout returns the same result string to its caller.` },
  ].map((frame) => ({ ...frame, amount, result, strategy }));
}

function render() {
  const frame = frames[current];
  const strategy = frame.strategy;
  els.stepCount.textContent = `FRAME ${current + 1} / ${frames.length}`;
  els.clientDetail.textContent = frame.chosen ? `Creates ${strategy.display} strategy` : `Chooses ${strategy.name}`;
  els.strategyName.textContent = strategy.name;
  els.strategyDetail.textContent = frame.chosen ? `Behavior: ${strategy.reference}` : "Implements the shared contract";
  els.checkoutDetail.textContent = frame.injected ? `payment_strategy → ${strategy.name}` : "payment_strategy waits for a reference";
  els.callRow.style.visibility = frame.call ? "visible" : "hidden";
  els.callCode.textContent = `Checkout.pay(${frame.amount}) → ${strategy.name}.make_payment(${frame.amount})`;
  els.callDetail.textContent = frame.call
    ? `${strategy.name}.make_payment(${frame.amount}) is called through the stored reference.`
    : "Checkout forwards the amount to its stored strategy.";
  els.result.classList.toggle("visible", frame.returned);
  els.resultText.textContent = frame.result;
  els.status.textContent = frame.status;

  for (const node of [els.clientNode, els.strategyNode, els.checkoutNode]) {
    node.classList.remove("active", "selected", "done");
  }
  els.choiceLink.classList.toggle("active", frame.active === "strategy" && frame.chosen);
  els.injectLink.classList.toggle("active", frame.injected && frame.active === "checkout");
  if (frame.active === "client") els.clientNode.classList.add("active");
  if (frame.active === "strategy") els.strategyNode.classList.add("active");
  if (frame.active === "checkout") els.checkoutNode.classList.add("active");
  if (frame.active === "call") {
    els.checkoutNode.classList.add("selected");
    els.strategyNode.classList.add("active");
    els.callBox.classList.add("active");
  } else {
    els.callBox.classList.remove("active");
  }
  if (frame.returned) els.strategyNode.classList.add("done");
  if (frame.injected && frame.active !== "checkout" && frame.active !== "call") els.checkoutNode.classList.add("done");
  els.timeline.replaceChildren(...frames.map((_, index) => {
    const marker = document.createElement("span");
    marker.className = index === current ? "on" : index < current ? "past" : "";
    return marker;
  }));
  els.step.disabled = current === frames.length - 1;
}

function stop() {
  if (timer !== null) window.clearInterval(timer);
  timer = null;
  els.play.textContent = "▶ Play";
}

function rebuild(reset = true) {
  stop();
  frames = buildFrames();
  if (reset) current = 0;
  render();
}

function advance() {
  if (current < frames.length - 1) {
    current += 1;
    render();
  }
  if (current === frames.length - 1) stop();
}

els.play.addEventListener("click", () => {
  if (timer !== null) {
    stop();
    return;
  }
  if (current === frames.length - 1) current = 0;
  els.play.textContent = "Ⅱ Pause";
  render();
  timer = window.setInterval(advance, Number(els.speed.value));
});
els.step.addEventListener("click", () => { stop(); advance(); });
els.reset.addEventListener("click", () => rebuild(true));
els.strategy.addEventListener("change", () => rebuild(true));
els.amount.addEventListener("input", () => rebuild(true));
els.speed.addEventListener("input", () => {
  const value = Number(els.speed.value);
  els.speedLabel.textContent = value < 600 ? "Fast" : value > 1100 ? "Slow" : "Normal";
  if (timer !== null) {
    stop();
    els.play.click();
  }
});

els.sourceCode.textContent = SOURCE;
rebuild();
