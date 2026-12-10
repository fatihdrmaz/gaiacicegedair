-- Kurumsal satışta fiyatlar KDV hariç girilir; KDV ürün bazında, siparişte ayrı saklanır.
alter table products add column if not exists vat_rate numeric(5,2) not null default 20;

alter table corporate_orders add column if not exists net_amount numeric(12,2);
alter table corporate_orders add column if not exists vat_rate numeric(5,2);
alter table corporate_orders add column if not exists vat_amount numeric(12,2);
-- budget = KDV dahil toplam (iyzico'dan çekilen tutar)
