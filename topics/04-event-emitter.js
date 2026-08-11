// 04 — EventEmitter: Node's core pub/sub primitive.
// Run: node topics/04-event-emitter.js

const { EventEmitter } = require("events");

class OrderService extends EventEmitter {
  placeOrder(order) {
    console.log("Processing order", order.id);
    this.emit("order:placed", order); // notify all listeners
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
