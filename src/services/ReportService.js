const ReportRepository = require('../repositories/ReportRepository');

class ReportService {
  /**
   * Customer-wise Sales Report with calculated summary KPIs
   */
  async getCustomerWiseSales(filters) {
    const data = await ReportRepository.getCustomerWiseSalesReport(filters);

    const totalCustomers = data.length;
    const totalInvoices = data.reduce((sum, row) => sum + parseInt(row.total_invoices || 0), 0);
    const totalSalesAmount = data.reduce((sum, row) => sum + parseFloat(row.total_net_amount || 0), 0);
    const totalPaidAmount = data.reduce((sum, row) => sum + parseFloat(row.total_paid || 0), 0);
    const totalBalanceAmount = data.reduce((sum, row) => sum + parseFloat(row.total_balance || 0), 0);
    const avgCustomerSpend = totalCustomers > 0 ? totalSalesAmount / totalCustomers : 0;

    return {
      summary: {
        totalCustomers,
        totalInvoices,
        totalSalesAmount,
        totalPaidAmount,
        totalBalanceAmount,
        avgCustomerSpend
      },
      records: data
    };
  }

  /**
   * Item-wise Sales Report with calculated summary KPIs
   */
  async getItemWiseSales(filters) {
    const data = await ReportRepository.getItemWiseSalesReport(filters);

    const totalUniqueItems = data.length;
    const totalQuantitySold = data.reduce((sum, row) => sum + parseInt(row.quantity_sold || 0), 0);
    const totalRevenue = data.reduce((sum, row) => sum + parseFloat(row.total_revenue || 0), 0);
    const totalCost = data.reduce((sum, row) => sum + parseFloat(row.total_cost || 0), 0);
    const totalGrossProfit = data.reduce((sum, row) => sum + parseFloat(row.gross_profit || 0), 0);
    const overallMargin = totalRevenue > 0 ? (totalGrossProfit / totalRevenue) * 100 : 0;

    return {
      summary: {
        totalUniqueItems,
        totalQuantitySold,
        totalRevenue,
        totalCost,
        totalGrossProfit,
        overallMargin
      },
      records: data
    };
  }

  /**
   * Sales Transactions Summary Report
   */
  async getSalesSummary(filters) {
    const data = await ReportRepository.getSalesSummaryReport(filters);

    // If user filtered specifically by 'cancelled', calculate summary for cancelled
    // Otherwise, exclude cancelled sales from summary metrics so financial KPIs reflect confirmed sales
    const isCancelledFilter = filters?.status === 'cancelled';
    const activeData = isCancelledFilter ? data : data.filter(row => row.status !== 'cancelled');

    const totalOrders = activeData.length;
    const totalGross = activeData.reduce((sum, row) => sum + parseFloat(row.total_amount || 0), 0);
    const totalDiscount = activeData.reduce((sum, row) => sum + parseFloat(row.discount_amount || 0), 0);
    const totalNetSales = activeData.reduce((sum, row) => sum + parseFloat(row.net_amount || 0), 0);
    const totalCollected = activeData.reduce((sum, row) => sum + parseFloat(row.advance_amount || 0), 0);
    const totalOutstanding = activeData.reduce((sum, row) => sum + parseFloat(row.balance_amount || 0), 0);
    const totalUnitsSold = activeData.reduce((sum, row) => sum + parseInt(row.total_units || 0), 0);
    const avgOrderValue = totalOrders > 0 ? totalNetSales / totalOrders : 0;

    return {
      summary: {
        totalOrders,
        totalGross,
        totalDiscount,
        totalNetSales,
        totalCollected,
        totalOutstanding,
        totalUnitsSold,
        avgOrderValue
      },
      records: data
    };
  }

  /**
   * Current Stock Levels & Valuation
   */
  async getStockSummary(filters) {
    const data = await ReportRepository.getStockSummaryReport(filters);

    const totalProducts = data.length;
    const totalUnits = data.reduce((sum, row) => sum + parseInt(row.current_stock || 0), 0);
    const totalCostValue = data.reduce((sum, row) => sum + parseFloat(row.total_cost_value || 0), 0);
    const totalRetailValue = data.reduce((sum, row) => sum + parseFloat(row.total_retail_value || 0), 0);
    const potentialProfit = totalRetailValue - totalCostValue;
    const averageMargin = totalRetailValue > 0 ? (potentialProfit / totalRetailValue) * 100 : 0;

    const lowStockCount = data.filter(row => row.stock_status === 'LOW_STOCK').length;
    const outOfStockCount = data.filter(row => row.stock_status === 'OUT_OF_STOCK').length;

    return {
      summary: {
        totalProducts,
        totalUnits,
        totalCostValue,
        totalRetailValue,
        potentialProfit,
        averageMargin,
        lowStockCount,
        outOfStockCount
      },
      records: data
    };
  }

  /**
   * Low Stock & Reorder Report
   */
  async getLowStock(filters) {
    const data = await ReportRepository.getLowStockReport(filters);

    const totalLowStockSkus = data.length;
    const totalUnitsToReorder = data.reduce((sum, row) => sum + parseInt(row.reorder_needed || 0), 0);
    const totalEstimatedReorderCost = data.reduce((sum, row) => sum + parseFloat(row.estimated_reorder_cost || 0), 0);
    const criticalCount = data.filter(row => row.current_stock <= 0).length;

    return {
      summary: {
        totalLowStockSkus,
        totalUnitsToReorder,
        totalEstimatedReorderCost,
        criticalCount
      },
      records: data
    };
  }

  /**
   * Category Stock Valuation Report
   */
  async getCategoryStockValuation(filters) {
    const data = await ReportRepository.getCategoryStockValuationReport(filters);

    const totalCategories = data.length;
    const totalSkus = data.reduce((sum, row) => sum + parseInt(row.total_skus || 0), 0);
    const totalUnits = data.reduce((sum, row) => sum + parseInt(row.total_units || 0), 0);
    const totalCostValue = data.reduce((sum, row) => sum + parseFloat(row.total_cost_value || 0), 0);
    const totalRetailValue = data.reduce((sum, row) => sum + parseFloat(row.total_retail_value || 0), 0);
    const totalPotentialProfit = totalRetailValue - totalCostValue;
    const averageMargin = totalRetailValue > 0 ? (totalPotentialProfit / totalRetailValue) * 100 : 0;

    return {
      summary: {
        totalCategories,
        totalSkus,
        totalUnits,
        totalCostValue,
        totalRetailValue,
        totalPotentialProfit,
        averageMargin
      },
      records: data
    };
  }

  /**
   * Payment Type-Wise Daily Collections Report
   */
  async getPaymentTypeWiseDailyCollections(filters) {
    const data = await ReportRepository.getPaymentTypeWiseDailyCollectionsReport(filters);

    const totalDays = data.length;
    const totalInvoices = data.reduce((sum, row) => sum + parseInt(row.total_invoices || 0), 0);
    const totalNetSales = data.reduce((sum, row) => sum + parseFloat(row.total_net_sales || 0), 0);
    const totalCollected = data.reduce((sum, row) => sum + parseFloat(row.total_collected || 0), 0);
    const totalBalance = data.reduce((sum, row) => sum + parseFloat(row.total_balance || 0), 0);
    const totalCash = data.reduce((sum, row) => sum + parseFloat(row.cash_collected || 0), 0);
    const totalCard = data.reduce((sum, row) => sum + parseFloat(row.card_collected || 0), 0);
    const totalUpi = data.reduce((sum, row) => sum + parseFloat(row.upi_collected || 0), 0);
    const totalCheque = data.reduce((sum, row) => sum + parseFloat(row.cheque_collected || 0), 0);
    const totalOther = data.reduce((sum, row) => sum + parseFloat(row.other_collected || 0), 0);
    const avgDailyCollection = totalDays > 0 ? totalCollected / totalDays : 0;

    const paymentMethodsDistribution = [
      { name: 'Cash', value: totalCash, color: '#10B981' },
      { name: 'Card', value: totalCard, color: '#3B82F6' },
      { name: 'UPI / QR', value: totalUpi, color: '#6366F1' },
      { name: 'Cheque', value: totalCheque, color: '#8B5CF6' },
      { name: 'Other', value: totalOther, color: '#F59E0B' }
    ].filter(item => item.value > 0);

    return {
      summary: {
        totalDays,
        totalInvoices,
        totalNetSales,
        totalCollected,
        totalBalance,
        totalCash,
        totalCard,
        totalUpi,
        totalCheque,
        totalOther,
        avgDailyCollection,
        paymentMethodsDistribution
      },
      records: data
    };
  }

  /**
   * Sales Profit Report with calculated financial KPIs, breakdown & daily trends
   * Supports reportType: 'sales' (invoice sales basis) | 'collection' (payment collection basis with proportional cost & profit)
   */
  async getSalesProfitReport(filters) {
    const reportType = filters?.reportType === 'collection' ? 'collection' : 'sales';

    if (reportType === 'collection') {
      const [collectionRecords, dailyTrends, itemRecords] = await Promise.all([
        ReportRepository.getCollectionProfitReport(filters),
        ReportRepository.getCollectionProfitDailyTrend(filters),
        ReportRepository.getCollectionItemWiseProfitReport(filters)
      ]);

      const totalTransactions = collectionRecords.length;
      const uniqueSalesMap = new Map();
      for (const row of collectionRecords) {
        if (!uniqueSalesMap.has(row.sale_id)) {
          uniqueSalesMap.set(row.sale_id, {
            units: parseInt(row.total_units || 0),
            netAmount: parseFloat(row.invoice_net_amount || 0)
          });
        }
      }
      const totalInvoices = uniqueSalesMap.size;
      const totalUnitsSold = Array.from(uniqueSalesMap.values()).reduce((sum, v) => sum + v.units, 0);
      const totalInvoiceAmount = Array.from(uniqueSalesMap.values()).reduce((sum, v) => sum + v.netAmount, 0);

      const totalSalesAmount = collectionRecords.reduce((sum, row) => sum + parseFloat(row.collected_amount || 0), 0);
      const totalCostAmount = collectionRecords.reduce((sum, row) => sum + parseFloat(row.total_cost || 0), 0);
      const totalGrossProfit = totalSalesAmount - totalCostAmount;
      const overallMargin = totalSalesAmount > 0 ? (totalGrossProfit / totalSalesAmount) * 100 : 0;
      const avgProfitPerInvoice = totalTransactions > 0 ? totalGrossProfit / totalTransactions : 0;
      const avgSalesPerInvoice = totalTransactions > 0 ? totalSalesAmount / totalTransactions : 0;

      const parsedRecords = collectionRecords.map(r => {
        let rawItems = [];
        if (r.items_json) {
          try {
            rawItems = typeof r.items_json === 'string' ? JSON.parse(r.items_json) : r.items_json;
          } catch {
            rawItems = [];
          }
        }
        const ratio = parseFloat(r.collection_ratio || 0);
        const scaledItems = (Array.isArray(rawItems) ? rawItems : []).map(item => {
          const fullLineTotal = parseFloat(item.line_total || 0);
          const fullItemCost = parseFloat(item.item_cost || 0);
          const realizedLineTotal = Math.round(fullLineTotal * ratio * 100) / 100;
          const realizedItemCost = Math.round(fullItemCost * ratio * 100) / 100;
          const realizedItemProfit = Math.round((realizedLineTotal - realizedItemCost) * 100) / 100;
          return {
            ...item,
            full_line_total: fullLineTotal,
            full_item_cost: fullItemCost,
            line_total: realizedLineTotal,
            item_cost: realizedItemCost,
            item_profit: realizedItemProfit,
            margin_percentage: realizedLineTotal > 0 ? Math.round((realizedItemProfit / realizedLineTotal) * 10000) / 100 : 0
          };
        });

        return {
          ...r,
          payment_id: r.payment_id,
          payment_date: r.payment_date,
          payment_type: r.payment_type,
          payment_notes: r.payment_notes,
          invoice_net_amount: parseFloat(r.invoice_net_amount || 0),
          invoice_total_cost: parseFloat(r.invoice_total_cost || 0),
          collected_amount: parseFloat(r.collected_amount || 0),
          sales_amount: parseFloat(r.collected_amount || 0),
          collection_ratio: ratio,
          collection_percentage: Math.round(ratio * 1000) / 10,
          gross_amount: parseFloat(r.gross_amount || 0),
          discount_amount: parseFloat(r.discount_amount || 0),
          prescription_charges: parseFloat(r.prescription_charges || 0),
          paid_amount: parseFloat(r.paid_amount || 0),
          balance_amount: parseFloat(r.balance_amount || 0),
          total_units: parseInt(r.total_units || 0),
          total_items: parseInt(r.total_items || 0),
          total_cost: parseFloat(r.total_cost || 0),
          gross_profit: parseFloat(r.gross_profit || 0),
          profit_margin_percentage: parseFloat(r.profit_margin_percentage || 0),
          items: scaledItems
        };
      });

      return {
        reportType: 'collection',
        summary: {
          reportType: 'collection',
          totalTransactions,
          totalInvoices,
          totalUnitsSold,
          totalInvoiceAmount,
          totalCollectedAmount: totalSalesAmount,
          totalSalesAmount,
          totalCostAmount,
          totalGrossProfit,
          overallMargin,
          avgProfitPerInvoice,
          avgSalesPerInvoice
        },
        records: parsedRecords,
        dailyTrends: dailyTrends.map(t => ({
          date: t.date,
          invoices_count: parseInt(t.invoices_count || 0),
          total_sales: parseFloat(t.total_sales || 0),
          total_cost: parseFloat(t.total_cost || 0),
          gross_profit: parseFloat(t.gross_profit || 0),
          profit_margin: parseFloat(t.profit_margin || 0)
        })),
        itemRecords: itemRecords.map(item => ({
          ...item,
          cost_price: parseFloat(item.cost_price || 0),
          quantity_sold: parseInt(item.quantity_sold || 0),
          realized_units: parseFloat(item.realized_units || 0),
          avg_unit_price: parseFloat(item.avg_unit_price || 0),
          total_discount: parseFloat(item.total_discount || 0),
          total_revenue: parseFloat(item.total_revenue || 0),
          total_cost: parseFloat(item.total_cost || 0),
          gross_profit: parseFloat(item.gross_profit || 0),
          margin_percentage: parseFloat(item.total_revenue) > 0 
            ? (parseFloat(item.gross_profit) / parseFloat(item.total_revenue)) * 100 
            : 0
        }))
      };
    }

    const [invoiceRecords, dailyTrends, itemRecords] = await Promise.all([
      ReportRepository.getSalesProfitReport(filters),
      ReportRepository.getSalesProfitDailyTrend(filters),
      ReportRepository.getItemWiseSalesReport(filters)
    ]);

    const totalInvoices = invoiceRecords.length;
    const totalUnitsSold = invoiceRecords.reduce((sum, row) => sum + parseInt(row.total_units || 0), 0);
    const totalSalesAmount = invoiceRecords.reduce((sum, row) => sum + parseFloat(row.sales_amount || 0), 0);
    const totalCostAmount = invoiceRecords.reduce((sum, row) => sum + parseFloat(row.total_cost || 0), 0);
    const totalGrossProfit = totalSalesAmount - totalCostAmount;
    const overallMargin = totalSalesAmount > 0 ? (totalGrossProfit / totalSalesAmount) * 100 : 0;
    const avgProfitPerInvoice = totalInvoices > 0 ? totalGrossProfit / totalInvoices : 0;
    const avgSalesPerInvoice = totalInvoices > 0 ? totalSalesAmount / totalInvoices : 0;

    const parsedRecords = invoiceRecords.map(r => {
      let items = [];
      if (r.items_json) {
        try {
          items = typeof r.items_json === 'string' ? JSON.parse(r.items_json) : r.items_json;
        } catch {
          items = [];
        }
      }
      return {
        ...r,
        sales_amount: parseFloat(r.sales_amount || 0),
        gross_amount: parseFloat(r.gross_amount || 0),
        discount_amount: parseFloat(r.discount_amount || 0),
        prescription_charges: parseFloat(r.prescription_charges || 0),
        paid_amount: parseFloat(r.paid_amount || 0),
        balance_amount: parseFloat(r.balance_amount || 0),
        total_units: parseInt(r.total_units || 0),
        total_items: parseInt(r.total_items || 0),
        total_cost: parseFloat(r.total_cost || 0),
        gross_profit: parseFloat(r.gross_profit || 0),
        profit_margin_percentage: parseFloat(r.profit_margin_percentage || 0),
        items: Array.isArray(items) ? items : []
      };
    });

    return {
      reportType: 'sales',
      summary: {
        reportType: 'sales',
        totalTransactions: totalInvoices,
        totalInvoices,
        totalUnitsSold,
        totalSalesAmount,
        totalCostAmount,
        totalGrossProfit,
        overallMargin,
        avgProfitPerInvoice,
        avgSalesPerInvoice
      },
      records: parsedRecords,
      dailyTrends: dailyTrends.map(t => ({
        date: t.date,
        invoices_count: parseInt(t.invoices_count || 0),
        total_sales: parseFloat(t.total_sales || 0),
        total_cost: parseFloat(t.total_cost || 0),
        gross_profit: parseFloat(t.gross_profit || 0),
        profit_margin: parseFloat(t.profit_margin || 0)
      })),
      itemRecords: itemRecords.map(item => ({
        ...item,
        cost_price: parseFloat(item.cost_price || 0),
        quantity_sold: parseInt(item.quantity_sold || 0),
        avg_unit_price: parseFloat(item.avg_unit_price || 0),
        total_discount: parseFloat(item.total_discount || 0),
        total_revenue: parseFloat(item.total_revenue || 0),
        total_cost: parseFloat(item.total_cost || 0),
        gross_profit: parseFloat(item.gross_profit || 0),
        margin_percentage: parseFloat(item.total_revenue) > 0 
          ? (parseFloat(item.gross_profit) / parseFloat(item.total_revenue)) * 100 
          : 0
      }))
    };
  }
}

module.exports = new ReportService();
