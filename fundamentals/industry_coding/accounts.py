# ICA practice: Level 1, account basics
# An AccountStore starts empty and manages accounts by string ID.
# All amounts are integer cents. Failed operations leave the store unchanged.
# Separate AccountStore instances keep independent state.
#
# Step 1: Create an account.
# create(account_id) returns True and creates an account with balance 0.
# Return False if the ID is empty or already exists.
# Calls on the same store: create("ana") -> True, create("ana") -> False,
# create("") -> False.
#
# Step 2: Look up a balance.
# balance(account_id) returns the current balance, or None for an unknown ID.
# After step 1: balance("ana") -> 0, balance("missing") -> None.
#
# Step 3: Deposit money.
# deposit(account_id, amount) adds a positive amount and returns the new balance.
# Return None if the ID is unknown or the amount is zero or negative.
# Example: deposit("ana", 120) -> 120, deposit("ana", -20) -> None,
# then balance("ana") -> 120.
#
# Start with __init__ and create. Check the three calls in step 1 before moving on.


class Account:
    def __init__(self, id: str) -> None:
        self.id = id
        self.balance = 0
    


class AccountStore:
    def __init__(self):
        # Choose your own representation.
        self.accounts: dict[str, Account] = {}
        
    def create(self, account_id: str) -> bool:
        """Create at balance zero; reject empty or duplicate IDs."""
        if not account_id or account_id == "": return False
        if account_id in self.accounts: return False # I know is linear lookup
        
        newAcct = Account(account_id)
        self.accounts[account_id] = newAcct
        
        return True
    def deposit(self, account_id: str, amount: int) -> int | None:
        """Return new balance; None for an unknown ID or nonpositive amount."""
        if not account_id or account_id == "": return None
        
        # We need to perform a lookup first
        if account_id not in self.accounts: return None
        if amount <= 0: return None
        
        existingAcct = self.accounts[account_id]
        existingAcct.balance += amount
        
        return existingAcct.balance

    def balance(self, account_id: str) -> int | None:
        """Return the balance, or None for an unknown account."""
        if not account_id or account_id == "": return None
        if account_id not in self.accounts: return None
        
        return self.accounts[account_id].balance
            
