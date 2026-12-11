// 04 — EventEmitter: Node's core pub/sub primitive.
// Run: node topics/04-event-emitter.js

const { EventEmitter } = require("node:events");

class OrderService extends EventEmitter {
  placeOrder(order) {
    console.log("Processing order", order.id);
    // Listeners start synchronously in registration order; emit does not await them.
    this.emit("order:placed", order);
  }
}

const orders = new OrderService();

orders.on("order:placed", (order) => console.log("  [email] sending confirmation for", order.id));
orders.on("order:placed", (order) => console.log("  [inventory] decrementing stock for", order.id));

orders.once("order:placed", () => console.log("  [analytics] fired ONCE only, ignored on later orders"));

// Always handle 'error' events — an emitted "error" with no listener CRASHES the process
orders.on("error", (err) => console.log("  [error handler] caught:", err.message));

orders.placeOrder({ id: 1 });
orders.placeOrder({ id: 2 }); // the "once" listener does NOT fire again

orders.emit("error", new Error("simulated failure")); // safely caught, not a crash

console.log("Listener count for 'order:placed':", orders.listenerCount("order:placed"));

// Separate example: an async listener starts synchronously, then yields at await.
// In-process observers are not a durable queue or confirmation of completed work.
// https://nodejs.org/docs/latest-v22.x/api/events.html#asynchronous-vs-synchronous
async function illustrateAsyncBoundary() {
  const emitter = new EventEmitter();
  let finishObserver;
  const observerFinished = new Promise((resolve) => { finishObserver = resolve; });

  emitter.on("receipt:requested", async () => {
    console.log("observer: started");
    await Promise.resolve();
    console.log("observer: finished");
    finishObserver();
  });
  emitter.on("receipt:requested", () => console.log("second listener: called"));
  const hadListeners = emitter.emit("receipt:requested");
  console.log("emit: returned", hadListeners);
  await observerFinished; // Wait on the separate completion signal, not on emit().
  console.log("caller: completion observed");
}

illustrateAsyncBoundary().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
