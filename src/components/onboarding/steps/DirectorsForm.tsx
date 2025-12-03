import { useState } from "react";
import { Plus, Trash2, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export interface Director {
  id: string;
  fullName: string;
  nationalId: string;
  idType: "national_id" | "passport";
  position: string;
  nationality: string;
  dateOfBirth: string;
}

interface DirectorsFormProps {
  directors: Director[];
  onChange: (directors: Director[]) => void;
}

export function DirectorsForm({ directors, onChange }: DirectorsFormProps) {
  const addDirector = () => {
    const newDirector: Director = {
      id: crypto.randomUUID(),
      fullName: "",
      nationalId: "",
      idType: "national_id",
      position: "",
      nationality: "Liberian",
      dateOfBirth: "",
    };
    onChange([...directors, newDirector]);
  };

  const updateDirector = (id: string, field: keyof Director, value: string) => {
    onChange(
      directors.map((d) =>
        d.id === id ? { ...d, [field]: value } : d
      )
    );
  };

  const removeDirector = (id: string) => {
    onChange(directors.filter((d) => d.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold text-foreground">Directors & Key Personnel</h2>
        <p className="text-sm text-muted-foreground">
          Add all directors and key personnel. Their identities will be verified against the Liberia National Identification Registry (NIR).
        </p>
      </div>

      <div className="space-y-4">
        {directors.map((director, index) => (
          <Card key={director.id} className="p-4 border-border bg-card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                  <User className="h-4 w-4 text-primary" />
                </div>
                <span className="font-medium text-foreground">Director {index + 1}</span>
              </div>
              {directors.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeDirector(director.id)}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Full Name (as per ID)</Label>
                <Input
                  value={director.fullName}
                  onChange={(e) => updateDirector(director.id, "fullName", e.target.value)}
                  placeholder="Enter full legal name"
                />
              </div>

              <div className="space-y-2">
                <Label>Position/Role</Label>
                <Input
                  value={director.position}
                  onChange={(e) => updateDirector(director.id, "position", e.target.value)}
                  placeholder="e.g., Managing Director"
                />
              </div>

              <div className="space-y-2">
                <Label>ID Type</Label>
                <Select
                  value={director.idType}
                  onValueChange={(value) => updateDirector(director.id, "idType", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="national_id">National ID (NIR)</SelectItem>
                    <SelectItem value="passport">Passport</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>
                  {director.idType === "national_id" ? "National ID Number" : "Passport Number"}
                </Label>
                <Input
                  value={director.nationalId}
                  onChange={(e) => updateDirector(director.id, "nationalId", e.target.value)}
                  placeholder={director.idType === "national_id" ? "NIR-XXXXXXXX" : "Passport number"}
                />
              </div>

              <div className="space-y-2">
                <Label>Nationality</Label>
                <Input
                  value={director.nationality}
                  onChange={(e) => updateDirector(director.id, "nationality", e.target.value)}
                  placeholder="e.g., Liberian"
                />
              </div>

              <div className="space-y-2">
                <Label>Date of Birth</Label>
                <Input
                  type="date"
                  value={director.dateOfBirth}
                  onChange={(e) => updateDirector(director.id, "dateOfBirth", e.target.value)}
                />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={addDirector}
        className="w-full border-dashed border-primary/50 text-primary hover:bg-primary/10"
      >
        <Plus className="h-4 w-4 mr-2" />
        Add Another Director
      </Button>

      <div className="p-4 rounded-lg bg-warning/10 border border-warning/20">
        <p className="text-sm text-warning">
          <strong>NIR Verification Required:</strong> All directors' identities will be verified via API integration with the Liberia National Identification Registry. Please ensure all information matches official records.
        </p>
      </div>
    </div>
  );
}
