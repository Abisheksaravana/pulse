public with sharing class AccountOpportunitiesController {
    @AuraEnabled(cacheable=true)
    public static List<Opportunity> getOpportunities(Id accountId) {
        if (accountId == null) {
            return new List<Opportunity>();
        }

        return [
            SELECT Id, Name, StageName, Amount, CloseDate, Type
            FROM Opportunity
            WHERE AccountId = :accountId
            ORDER BY CloseDate DESC
        ];
    }
}
