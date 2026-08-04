import type { GuardianMessage, MessageTone, TriggerType } from "../shared/types";

const message = (
  id: string,
  trigger: TriggerType,
  text: string,
  tone: MessageTone = "weird",
): GuardianMessage => ({
  id,
  trigger,
  text,
  tone,
  minSeverity: 1,
  maxSeverity: 4,
  cooldownMinutes: 20,
  weight: 1,
});

export const defaultMessagesEn: GuardianMessage[] = [
  message("view-1", "product_view", "I saw you.", "subtle"),
  message("view-2", "product_view", "Looking costs nothing. That is usually how it starts."),
  message(
    "view-3",
    "product_view",
    "The object does not know you want it yet. Let us keep it that way.",
  ),
  message(
    "view-4",
    "product_view",
    "You opened the page. The ritual is not irreversible yet.",
    "ominous",
  ),
  message("view-5", "product_view", "One more tab. The room got one degree colder.", "horror_cute"),
  message(
    "view-6",
    "product_view",
    "Breathe. The object will still be here tomorrow. You will be clearer.",
    "subtle",
  ),
  message("view-7", "product_view", "Nice page. Shame I am looking at it too.", "meta"),

  message(
    "cart-1",
    "add_to_cart",
    "“It is just one thing” is how most hauntings begin.",
    "sarcastic",
  ),
  message("cart-2", "add_to_cart", "The product entered the cart. The cart has noticed you too."),
  message("cart-3", "add_to_cart", "The object thinks it has a chance now."),
  message("cart-4", "add_to_cart", "You added something. The room lost a degree.", "horror_cute"),
  message("cart-5", "add_to_cart", "Added. Desire and need are arguing in the other room.", "meta"),
  message(
    "cart-6",
    "add_to_cart",
    "In the cart. Who decided this: you or the recommendation algorithm?",
    "sarcastic",
  ),

  message("open-1", "cart_open", "The cart is full. Curiously, it is still hungry."),
  message("open-2", "cart_open", "Everything adds up. That is the problem.", "ominous"),
  message("open-3", "cart_open", "The cart contains decisions you cannot defend yet."),
  message(
    "open-4",
    "cart_open",
    "Look closely at the list. How many of these existed in your mind an hour ago?",
    "meta",
  ),

  message("checkout-1", "checkout", "Ah. So you chose the full ritual.", "ominous"),
  message("checkout-2", "checkout", "The button says “Continue.” It does not say where."),
  message("checkout-3", "checkout", "There is still time to pretend this tab never existed."),
  message(
    "checkout-4",
    "checkout",
    "Checkout has started breathing. Slow. Patient.",
    "horror_cute",
  ),

  message(
    "payment-1",
    "payment",
    "Last question: do you want to own it, or be owned by the buying process?",
    "ominous",
  ),
  message("payment-2", "payment", "Payment is ready. So is regret."),
  message(
    "payment-3",
    "payment",
    "This is not a limited-time offer. Time is offering you one last chance.",
    "meta",
  ),
  message(
    "payment-4",
    "payment",
    "This is the last button. Strangely, it has your name.",
    "horror_cute",
  ),

  message("repeat-1", "repeat_visit", "You came back. So did {{productName}}.", "ominous"),
  message(
    "repeat-2",
    "repeat_visit",
    "This tab again. The product thinks this is a relationship now.",
    "horror_cute",
  ),
  message(
    "repeat-3",
    "repeat_visit",
    "You keep coming back. Maybe what you are looking for is not for sale.",
    "meta",
  ),

  message(
    "late-1",
    "late_night",
    "It is {{hour}}. The browser is awake. Your judgment might not be.",
    "sarcastic",
  ),
  message("late-2", "late_night", "Late-night purchases do not age well in daylight.", "ominous"),
  message(
    "late-3",
    "late_night",
    "At this hour, only insomnia and boredom buy things. Which one are you?",
    "meta",
  ),

  message(
    "override-1",
    "override",
    "You pressed “Continue anyway.” The “anyway” was the important part.",
    "meta",
  ),
  message("override-2", "override", "You closed the window. Not me.", "ominous"),

  message(
    "saved-1",
    "purchase_avoided",
    "The object returned to the nothing it came from.",
    "horror_cute",
  ),
  message(
    "saved-2",
    "purchase_avoided",
    "You chose not to choose right now. That is still a strong choice.",
    "subtle",
  ),
];
