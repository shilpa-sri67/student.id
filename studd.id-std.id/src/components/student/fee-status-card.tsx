
'use client';

import { Student } from '@/lib/types';
import { Wallet, Loader2, CheckCircle, FileText, IndianRupee, CreditCard, Banknote, Landmark, TrendingUp, TrendingDown } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

interface FeeStatusCardProps {
  student: Student;
  onFeeUpdate: (newPaidAmount: number) => void;
}

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'decimal',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
};


export function FeeStatusCard({ student, onFeeUpdate }: FeeStatusCardProps) {
    const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
    const [paymentAmount, setPaymentAmount] = useState<number>(student.feeDetails.due);
    const [paymentStatus, setPaymentStatus] = useState<'method_selection' | 'processing' | 'success'>('method_selection');
    const [lastPaidAmount, setLastPaidAmount] = useState<number>(0);
    const { toast } = useToast();
    const router = useRouter();

    const paidPercentage = student.feeDetails.total > 0 ? (student.feeDetails.paid / student.feeDetails.total) * 100 : 0;

    const handlePayFees = () => {
        if (paymentAmount <= 0) {
            toast({ title: "Invalid Amount", description: "Please enter a positive amount to pay.", variant: "destructive" });
            return;
        }
        if (paymentAmount > student.feeDetails.due) {
            toast({ title: "Overpayment", description: `You cannot pay more than the due amount of ₹${formatCurrency(student.feeDetails.due)}.`, variant: "destructive" });
            return;
        }

        setPaymentStatus('processing');
        setLastPaidAmount(paymentAmount);

        setTimeout(() => {
            const newPaidAmount = student.feeDetails.paid + paymentAmount;
            onFeeUpdate(newPaidAmount);
            setPaymentStatus('success');
            toast({ title: "Payment Successful!", description: `₹${formatCurrency(paymentAmount)} has been successfully paid.` });
        }, 2000); // 2 second timer
    };

    const handleOpenPaymentDialog = () => {
        setPaymentStatus('method_selection');
        setPaymentAmount(student.feeDetails.due > 0 ? student.feeDetails.due : 0);
        setIsPaymentDialogOpen(true);
    }
    
    const handleClosePaymentDialog = () => {
        setIsPaymentDialogOpen(false);
    }

    const handleViewInvoice = () => {
      router.push(`/student/invoice?studentId=${student.id}&paidAmount=${lastPaidAmount}`);
    }

    const renderPaymentMethodSelection = () => (
        <div>
            <div className="px-6 py-2">
                <Label htmlFor="payment-amount">Amount to Pay</Label>
                <div className="relative mt-1">
                    <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        id="payment-amount"
                        type="number"
                        value={paymentAmount}
                        onChange={(e) => setPaymentAmount(Number(e.target.value))}
                        className="pl-8 text-lg"
                        max={student.feeDetails.due}
                    />
                </div>
            </div>
            <Tabs defaultValue="card" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="card"><CreditCard className="mr-2" />Card</TabsTrigger>
                    <TabsTrigger value="upi"><Banknote className="mr-2" />UPI</TabsTrigger>
                    <TabsTrigger value="netbanking"><Landmark className="mr-2" />Net Banking</TabsTrigger>
                </TabsList>
                <TabsContent value="card" className="p-6 pt-4">
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="card-number">Card Number</Label>
                            <Input id="card-number" placeholder="1234 5678 9101 1121" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="card-name">Name on Card</Label>
                            <Input id="card-name" placeholder="John Doe" />
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                            <div className="space-y-2 col-span-2">
                                <Label htmlFor="expiry-date">Expiry Date</Label>
                                <Input id="expiry-date" placeholder="MM/YY" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="cvv">CVV</Label>
                                <Input id="cvv" placeholder="123" />
                            </div>
                        </div>
                    </div>
                </TabsContent>
                <TabsContent value="upi" className="p-6 pt-4">
                     <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="upi-id">UPI ID</Label>
                            <Input id="upi-id" placeholder="yourname@bank" />
                        </div>
                        <p className="text-xs text-muted-foreground text-center">A payment request will be sent to your UPI app.</p>
                    </div>
                </TabsContent>
                <TabsContent value="netbanking" className="p-6 pt-4">
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="bank-select">Select Bank</Label>
                             <Select>
                                <SelectTrigger id="bank-select">
                                    <SelectValue placeholder="Choose your bank" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="bank1">Federal Bank</SelectItem>
                                    <SelectItem value="bank2">Axis Bank</SelectItem>
                                    <SelectItem value="bank3">HDFC Bank</SelectItem>
                                    <SelectItem value="bank4">ICICI Bank</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <p className="text-xs text-muted-foreground text-center">You will be redirected to your bank's website.</p>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );

    return (
        <>
            <Card className="w-full max-w-4xl mx-auto">
                <CardHeader>
                    <CardTitle>Fee Status</CardTitle>
                    <CardDescription>An overview of your tuition fee payments.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="mb-6">
                        <div className="flex justify-between items-center mb-2">
                           <span className="text-muted-foreground">Progress</span>
                           <span className="font-bold">{paidPercentage.toFixed(2)}% Paid</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-4">
                            <div 
                                className="bg-primary h-4 rounded-full transition-all duration-500" 
                                style={{ width: `${paidPercentage}%`}}
                            ></div>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                        <div className="bg-card-foreground/5 p-4 rounded-lg">
                            <h4 className="text-sm font-medium text-muted-foreground mb-1">Total Fees</h4>
                            <p className="text-2xl font-bold flex items-center justify-center gap-1"><IndianRupee className="h-5 w-5"/>{formatCurrency(student.feeDetails.total)}</p>
                        </div>
                         <div className="bg-card-foreground/5 p-4 rounded-lg">
                            <h4 className="text-sm font-medium text-muted-foreground mb-1">Total Paid</h4>
                            <p className="text-2xl font-bold text-green-400 flex items-center justify-center gap-1">
                                <TrendingUp className="h-5 w-5"/>
                                <IndianRupee className="h-5 w-5"/>{formatCurrency(student.feeDetails.paid)}
                            </p>
                        </div>
                         <div className="bg-card-foreground/5 p-4 rounded-lg">
                            <h4 className="text-sm font-medium text-muted-foreground mb-1">Balance Due</h4>
                            <p className="text-2xl font-bold text-yellow-400 flex items-center justify-center gap-1">
                                <TrendingDown className="h-5 w-5"/>
                                <IndianRupee className="h-5 w-5"/>{formatCurrency(student.feeDetails.due)}
                            </p>
                        </div>
                    </div>
                    {student.feeDetails.due > 0 && (
                        <div className="mt-6 text-center">
                            <Button variant="default" size="lg" onClick={handleOpenPaymentDialog}>
                                <Wallet className="mr-2 h-4 w-4"/>
                                Pay Fees
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

            <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
                <DialogContent className="p-0 max-w-lg">
                    <DialogHeader className="p-6 pb-2">
                        <DialogTitle>Fee Payment</DialogTitle>
                        <DialogDescription>
                            Your total due amount is ₹{formatCurrency(student.feeDetails.due)}.
                        </DialogDescription>
                    </DialogHeader>
                    
                    {paymentStatus === 'method_selection' && renderPaymentMethodSelection()}

                    {paymentStatus === 'processing' && (
                        <div className="flex flex-col items-center justify-center gap-4 p-12">
                            <Loader2 className="w-16 h-16 animate-spin text-primary" />
                            <p className="text-muted-foreground">Processing your payment, please wait...</p>
                            <p className="text-sm text-muted-foreground">(This may take a few seconds)</p>
                        </div>
                    )}

                    {paymentStatus === 'success' && (
                        <div className="flex flex-col items-center justify-center gap-4 p-12">
                            <CheckCircle className="w-16 h-16 text-green-500" />
                            <h3 className="text-lg font-bold">Payment Successful!</h3>
                            <p className="text-muted-foreground">₹{formatCurrency(lastPaidAmount)} has been paid towards your fees.</p>
                        </div>
                    )}
                    
                    <DialogFooter className="bg-muted p-4">
                        {paymentStatus === 'method_selection' && (
                            <>
                                <Button variant="outline" onClick={handleClosePaymentDialog}>Cancel</Button>
                                <Button onClick={handlePayFees} disabled={paymentAmount <= 0}>Pay <IndianRupee className="h-4 w-4 mx-1"/> {formatCurrency(paymentAmount)}</Button>
                            </>
                        )}
                        {paymentStatus === 'success' && (
                            <>
                                <Button variant="outline" onClick={handleClosePaymentDialog}>Close</Button>
                                <Button onClick={handleViewInvoice}><FileText className="mr-2 h-4 w-4" /> View Invoice</Button>
                            </>
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
