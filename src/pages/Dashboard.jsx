import React from 'react';
import PageShell from '@/components/PageShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, ShoppingCart, CreditCard, Box } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAppContext } from '@/context/AppContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Link } from 'react-router-dom';

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const ChartCard = ({ title, data, children }) => (
    <Card>
        <CardHeader>
            <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
            <ResponsiveContainer width="100%" height={300}>
                {children}
            </ResponsiveContainer>
        </CardContent>
    </Card>
);

const Dashboard = () => {
  const { data, settings, getCurrencySymbol } = useAppContext();
  const currencySymbol = getCurrencySymbol(settings.currency);

  const netSales = data.sales.reduce((acc, sale) => acc + sale.total, 0) - data.salesReturns.reduce((acc, ret) => acc + ret.amount, 0);
  const netPurchases = data.purchases.reduce((acc, pur) => acc + pur.total, 0);
  const totalExpenses = data.expenses.reduce((acc, exp) => acc + exp.amount, 0);
  const totalProducts = data.products.reduce((acc, prod) => acc + prod.stock, 0);

  const stats = [
    {
      title: 'Net Sales',
      value: `${currencySymbol}${netSales.toFixed(2)}`,
      icon: DollarSign,
      color: 'text-green-400',
      bgColor: 'bg-green-500/10',
    },
    {
      title: 'Net Purchases',
      value: `${currencySymbol}${netPurchases.toFixed(2)}`,
      icon: ShoppingCart,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10',
    },
    {
      title: 'Total Expenses',
      value: `${currencySymbol}${totalExpenses.toFixed(2)}`,
      icon: CreditCard,
      color: 'text-orange-400',
      bgColor: 'bg-orange-500/10',
    },
    {
      title: 'Products in Stock',
      value: `${totalProducts} Items`,
      icon: Box,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10',
      link: '/products'
    },
  ];

  const salesData = data.sales.map(s => ({ name: new Date(s.date).toLocaleDateString(), Sales: s.total }));
  const expensesData = data.expenses.map(e => ({ name: new Date(e.date).toLocaleDateString(), Expenses: e.amount }));

  const StatCard = ({ stat }) => (
    <Card className="border-border/60 hover:border-primary/80 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {stat.title}
        </CardTitle>
        <div className={`p-2 rounded-md ${stat.bgColor}`}>
          <stat.icon className={`h-5 w-5 ${stat.color}`} />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold">{stat.value}</div>
        <p className="text-xs text-muted-foreground mt-1">
          Updated just now
        </p>
      </CardContent>
    </Card>
  );

  return (
    <PageShell title="Dashboard">
      <div className="space-y-8">
        <motion.h1
          className="text-4xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-foreground/80"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          Welcome Back, Admin!
        </motion.h1>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.title}
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.1 * index, duration: 0.4 }}
            >
              {stat.link ? (
                <Link to={stat.link}><StatCard stat={stat} /></Link>
              ) : (
                <StatCard stat={stat} />
              )}
            </motion.div>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
            <ChartCard title="Sales Overview" data={salesData}>
                <LineChart data={salesData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis tickFormatter={(value) => `${currencySymbol}${value}`} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip formatter={(value) => `${currencySymbol}${value.toFixed(2)}`} contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }} />
                    <Legend />
                    <Line type="monotone" dataKey="Sales" stroke="hsl(var(--primary))" activeDot={{ r: 8 }} />
                </LineChart>
            </ChartCard>
            <ChartCard title="Expenses Overview" data={expensesData}>
                <BarChart data={expensesData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis tickFormatter={(value) => `${currencySymbol}${value}`} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip formatter={(value) => `${currencySymbol}${value.toFixed(2)}`} contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }} />
                    <Legend />
                    <Bar dataKey="Expenses" fill="hsl(var(--primary))" />
                </BarChart>
            </ChartCard>
        </div>

      </div>
    </PageShell>
  );
};

export default Dashboard;