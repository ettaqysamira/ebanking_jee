package org.exemple.ebanking_backend.web;

import org.exemple.ebanking_backend.dtos.*;
import org.exemple.ebanking_backend.dtos.*;
import org.exemple.ebanking_backend.dtos.*;
import org.exemple.ebanking_backend.dtos.*;
import org.exemple.ebanking_backend.exceptions.BalanceNotSufficientException;
import org.exemple.ebanking_backend.exceptions.BankAccountNotFoundException;
import org.exemple.ebanking_backend.exceptions.CustomerNotFoundException;
import org.exemple.ebanking_backend.services.BankAccountService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin("*")
public class BankAccountRestAPI {
    private BankAccountService bankAccountService;

    public BankAccountRestAPI(BankAccountService bankAccountService) {
        this.bankAccountService = bankAccountService;
    }

    @GetMapping("/accounts/{accountId}")
    public BankAccountDTO getBankAccount(@PathVariable String accountId) throws BankAccountNotFoundException {
        return bankAccountService.getBankAccount(accountId);
    }
    @GetMapping("/accounts")
    public List<BankAccountDTO> listAccounts(){
        return bankAccountService.bankAccountList();
    }
    @GetMapping("/accounts/{accountId}/operations")
    public List<AccountOperationDTO> getHistory(@PathVariable String accountId){
        return bankAccountService.accountHistory(accountId);
    }

    @GetMapping("/accounts/{accountId}/pageOperations")
    public AccountHistoryDTO getAccountHistory(
            @PathVariable String accountId,
            @RequestParam(name="page",defaultValue = "0") int page,
            @RequestParam(name="size",defaultValue = "5")int size) throws BankAccountNotFoundException {
        return bankAccountService.getAccountHistory(accountId,page,size);
    }
    @PostMapping("/accounts/debit")
    public DebitDTO debit(@RequestBody DebitDTO debitDTO) throws BankAccountNotFoundException, BalanceNotSufficientException {
        this.bankAccountService.debit(debitDTO.getAccountId(),debitDTO.getAmount(),debitDTO.getDescription());
        return debitDTO;
    }
    @PostMapping("/accounts/credit")
    public CreditDTO credit(@RequestBody CreditDTO creditDTO) throws BankAccountNotFoundException {
        this.bankAccountService.credit(creditDTO.getAccountId(),creditDTO.getAmount(),creditDTO.getDescription());
        return creditDTO;
    }
    @PostMapping("/accounts/transfer")
    public void transfer(@RequestBody TransferRequestDTO transferRequestDTO) throws BankAccountNotFoundException, BalanceNotSufficientException {
        this.bankAccountService.transfer(
                transferRequestDTO.getAccountSource(),
                transferRequestDTO.getAccountDestination(),
                transferRequestDTO.getAmount());
    }

    @GetMapping("/accounts/stats")
    public java.util.Map<String, Object> stats() {
        return bankAccountService.getDashboardStats();
    }

    @PostMapping("/accounts/current")
    public CurrentBankAccountDTO saveCurrentAccount(@RequestBody Map<String, Object> request) throws CustomerNotFoundException {
        double balance = Double.parseDouble(request.get("balance").toString());
        double overDraft = Double.parseDouble(request.get("overDraft").toString());
        Long customerId = Long.parseLong(request.get("customerId").toString());
        return bankAccountService.saveCurrentBankAccount(balance, overDraft, customerId);
    }
    
    @PostMapping("/accounts/saving")
    public SavingBankAccountDTO saveSavingAccount(@RequestBody Map<String, Object> request) throws CustomerNotFoundException {
        double balance = Double.parseDouble(request.get("balance").toString());
        double interestRate = Double.parseDouble(request.get("interestRate").toString());
        Long customerId = Long.parseLong(request.get("customerId").toString());
        return bankAccountService.saveSavingBankAccount(balance, interestRate, customerId);
    }
}
