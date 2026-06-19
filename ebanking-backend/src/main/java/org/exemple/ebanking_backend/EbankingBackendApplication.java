package org.exemple.ebanking_backend;

import org.exemple.ebanking_backend.dtos.BankAccountDTO;
import org.exemple.ebanking_backend.dtos.CurrentBankAccountDTO;
import org.exemple.ebanking_backend.dtos.CustomerDTO;
import org.exemple.ebanking_backend.dtos.SavingBankAccountDTO;
import org.exemple.ebanking_backend.security.entities.AppRole;
import org.exemple.ebanking_backend.security.entities.AppUser;
import org.exemple.ebanking_backend.security.services.SecurityService;
import org.exemple.ebanking_backend.services.BankAccountService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import java.util.List;
import java.util.stream.Stream;

@SpringBootApplication
public class EbankingBackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(EbankingBackendApplication.class, args);
    }

    @Bean
    CommandLineRunner commandLineRunner(BankAccountService bankAccountService, SecurityService securityService){
        return args -> {
            securityService.saveNewRole(new AppRole(null, "ADMIN"));
            securityService.saveNewRole(new AppRole(null, "USER"));

            AppUser admin = new AppUser();
            admin.setUsername("admin");
            admin.setPassword("admin");
            admin.setEmail("admin@gmail.com");
            securityService.saveNewUser(admin);
            securityService.addRoleToUser("admin", "ADMIN");
            securityService.addRoleToUser("admin", "USER");

            AppUser user = new AppUser();
            user.setUsername("user");
            user.setPassword("user");
            user.setEmail("user@gmail.com");
            securityService.saveNewUser(user);
            securityService.addRoleToUser("user", "USER");

            Stream.of("Samira","Alae","Sara").forEach(name->{
                CustomerDTO customer=new CustomerDTO();
                customer.setName(name);
                customer.setEmail(name+"@gmail.com");
                bankAccountService.saveCustomer(customer);
            });
            bankAccountService.listCustomers().forEach(customer->{
                try {
                    bankAccountService.saveCurrentBankAccount(Math.random()*90000,9000,customer.getId());
                    bankAccountService.saveSavingBankAccount(Math.random()*120000,5.5,customer.getId());
                } catch (Exception e) {
                    e.printStackTrace();
                }
            });
            List<BankAccountDTO> bankAccounts = bankAccountService.bankAccountList();
            for (BankAccountDTO bankAccount:bankAccounts){
                for (int i = 0; i < 10 ; i++) {
                    String accountId;
                    if(bankAccount instanceof SavingBankAccountDTO){
                        accountId=((SavingBankAccountDTO) bankAccount).getId();
                    } else{
                        accountId=((CurrentBankAccountDTO) bankAccount).getId();
                    }
                    try {
                        bankAccountService.credit(accountId,10000+Math.random()*120000,"Credit");
                        bankAccountService.debit(accountId,1000+Math.random()*9000,"Debit");
                    } catch (Exception e) {
                        e.printStackTrace();
                    }
                }
            }
        };
    }
}
