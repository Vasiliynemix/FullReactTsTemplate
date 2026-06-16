// Категория транзакции (many-to-many).
export interface Category {
  id: string;
  name: string;
}

// Транзакция. amount со знаком: депозит «+», списание «−».
export interface Transaction {
  id: string;
  amount: number;
  kind: string; // 'deposit' | 'withdrawal'
  acquirer: string;
  created_at: string;
  categories: Category[];
}

// Счёт с транзакциями (AccountWithTransactions на бэке).
export interface AccountDetail {
  id: string;
  user_id: string;
  name: string;
  balance: number;
  transactions: Transaction[];
}
