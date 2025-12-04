import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EntityType } from "./EntityTypeSelection";
import { CreditCard } from "lucide-react";

const entityDetailsSchema = z.object({
  businessName: z.string().min(2, "Business name must be at least 2 characters").max(100),
  registrationNumber: z.string().min(5, "Registration number is required").max(50),
  licenseNumber: z.string().min(3, "CBL License number is required").max(50),
  licenseExpiryDate: z.string().min(1, "License expiry date is required"),
  businessAddress: z.string().min(10, "Full business address is required").max(200),
  county: z.string().min(1, "County is required"),
  gpsCoordinates: z.string().min(5, "GPS coordinates are required for compliance verification").max(50),
  primaryContact: z.string().min(2, "Primary contact name is required").max(100),
  contactEmail: z.string().email("Valid email is required"),
  contactPhone: z.string().min(8, "Valid phone number is required").max(20),
  // Bank Account Details
  bankName: z.string().min(2, "Bank name is required").max(100),
  bankAccountNumber: z.string().min(5, "Account number is required").max(30),
  bankAccountName: z.string().min(2, "Account holder name is required").max(100),
  bankBranch: z.string().min(2, "Branch name is required").max(100),
  swiftCode: z.string().max(20).optional(),
});

export type EntityDetailsData = z.infer<typeof entityDetailsSchema>;

interface EntityDetailsFormProps {
  entityType: EntityType;
  defaultValues?: Partial<EntityDetailsData>;
  onSubmit: (data: EntityDetailsData) => void;
  formRef: React.RefObject<HTMLFormElement>;
}

const liberianCounties = [
  "Bomi", "Bong", "Gbarpolu", "Grand Bassa", "Grand Cape Mount",
  "Grand Gedeh", "Grand Kru", "Lofa", "Margibi", "Maryland",
  "Montserrado", "Nimba", "River Cess", "River Gee", "Sinoe"
];

const liberianBanks = [
  "Liberia Bank for Development and Investment (LBDI)",
  "Ecobank Liberia",
  "United Bank for Africa (UBA)",
  "First International Bank",
  "Global Bank Liberia",
  "Guaranty Trust Bank (GTBank)",
  "AccessBank Liberia",
];

export function EntityDetailsForm({ entityType, defaultValues, onSubmit, formRef }: EntityDetailsFormProps) {
  const form = useForm<EntityDetailsData>({
    resolver: zodResolver(entityDetailsSchema),
    defaultValues: {
      businessName: "",
      registrationNumber: "",
      licenseNumber: "",
      licenseExpiryDate: "",
      businessAddress: "",
      county: "",
      gpsCoordinates: "",
      primaryContact: "",
      contactEmail: "",
      contactPhone: "",
      bankName: "",
      bankAccountNumber: "",
      bankAccountName: "",
      bankBranch: "",
      swiftCode: "",
      ...defaultValues,
    },
  });

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold text-foreground">
          {entityType === "fx_bureau" ? "FX Bureau Details" : "MNO Details"}
        </h2>
        <p className="text-sm text-muted-foreground">
          Provide the official registration and licensing information for your entity.
        </p>
      </div>

      <Form {...form}>
        <form ref={formRef} onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <FormField
              control={form.control}
              name="businessName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Business Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter registered business name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="registrationNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Business Registration No.</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., LBR-2024-XXXXX" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <FormField
              control={form.control}
              name="licenseNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>CBL License Number</FormLabel>
                  <FormControl>
                    <Input placeholder="CBL/FX/XXXX" {...field} />
                  </FormControl>
                  <FormDescription>
                    Your Central Bank of Liberia issued license
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="licenseExpiryDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>License Expiry Date</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="businessAddress"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Business Address</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="Enter full business address including street, city..."
                    className="resize-none"
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid gap-4 md:grid-cols-2">
            <FormField
              control={form.control}
              name="county"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>County</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select county" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {liberianCounties.map((county) => (
                        <SelectItem key={county} value={county}>
                          {county}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="gpsCoordinates"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>GPS Coordinates <span className="text-destructive">*</span></FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., 6.3156, -10.8074" {...field} />
                  </FormControl>
                  <FormDescription>
                    Required for geolocation compliance tracking
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="pt-4 border-t border-border">
            <h3 className="text-sm font-semibold text-foreground mb-4">Primary Contact Person</h3>
            <div className="grid gap-4 md:grid-cols-3">
              <FormField
                control={form.control}
                name="primaryContact"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Contact person name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="contactEmail"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="email@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="contactPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <Input placeholder="+231 XXX XXX XXX" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Bank Account Details Section */}
          <div className="pt-4 border-t border-border">
            <div className="flex items-center gap-2 mb-4">
              <CreditCard className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">Bank Account Details</h3>
            </div>
            <p className="text-xs text-muted-foreground mb-4">
              Provide the bank account where funds will be transferred. This is required for settlement purposes.
            </p>
            
            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="bankName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bank Name <span className="text-destructive">*</span></FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select bank" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {liberianBanks.map((bank) => (
                          <SelectItem key={bank} value={bank}>
                            {bank}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="bankBranch"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Branch <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Sinkor Branch" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2 mt-4">
              <FormField
                control={form.control}
                name="bankAccountNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Account Number <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <Input placeholder="Enter account number" {...field} />
                    </FormControl>
                    <FormDescription>
                      For receiving and sending fund transfers
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="bankAccountName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Account Holder Name <span className="text-destructive">*</span></FormLabel>
                    <FormControl>
                      <Input placeholder="Name as it appears on account" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2 mt-4">
              <FormField
                control={form.control}
                name="swiftCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>SWIFT/BIC Code (Optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., LBDILRMO" {...field} />
                    </FormControl>
                    <FormDescription>
                      Required for international transfers
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        </form>
      </Form>
    </div>
  );
}
