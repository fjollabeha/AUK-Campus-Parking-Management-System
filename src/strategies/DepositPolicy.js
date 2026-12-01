// Strategy interface: each policy decides how to settle the held virtual deposit.
class DepositPolicy {
    settle() {
        throw new Error("Deposit policy must implement settle().");
    }
}

class RefundDepositPolicy extends DepositPolicy {
    settle() { return "Refunded"; }
}

class RetainDepositPolicy extends DepositPolicy {
    settle() { return "Retained"; }
}

module.exports = { DepositPolicy, RefundDepositPolicy, RetainDepositPolicy };
