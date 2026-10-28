"""Tests for the 01 — Strategy demo.

Run:  ./lld/run_tests.sh                          # every LLD test
      .venv/bin/pytest lld/patterns/01_strategy -q   # this item alone

pytest puts this folder on sys.path, so `from strategy import X` resolves.
"""
from strategy import Checkout, CreditCardPayment, PayPalPayment, CryptoPayment
import pytest

# from strategy import ...



def test_CC_payment():
    """Delete this test.

    Write 1 test for each part you named in README section 2.
    If a part needs no test, you probably do not need the part.
    """
    card_num = "1111-2222-3333-4444"
    amount = 100
    cc_strategy = CreditCardPayment(card_num)
    
    checkout = Checkout(cc_strategy)
    
        
    cc_payment_message_assert = f"Making a {amount} payment with card number: {card_num}"
    
    result = checkout.pay(amount)
    assert cc_payment_message_assert == result

def test_paypal_payment():
    account_num = "AAA-1111-BBBB"
    amount = 100
    pp_strategy = PayPalPayment(account_num)
    
    checkout = Checkout(pp_strategy)
    
    assert_msg = f"Making a {amount} payment with {account_num} Paypal account"
    
    assert assert_msg == checkout.pay(amount)
    

def test_crypto_payment():
    wallet_address = "asd-s3e3-crfr-rrr"
    amount = 400
    cr_strategy = CryptoPayment(wallet_address)
    checkout = Checkout(cr_strategy)
    
    assert_msg = f"Making a {amount} payment with {wallet_address} Cyrpto acct"
    
    assert assert_msg == checkout.pay(amount)