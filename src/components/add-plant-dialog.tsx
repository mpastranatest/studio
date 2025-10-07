'use client';

import { useState, useMemo, type ReactNode } from 'react';
import Image from 'next/image';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Camera, Wand2, ArrowLeft } from 'lucide-react';
import { identifyPlantFromImage } from '@/ai/flows/identify-plant-from-image';
import type { Plant, PlantIdentificationResult } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Card } from '@/components/ui/card';

type AddPlantDialogProps = {
  children: ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPlantAdded: (newPlant: Omit<Plant, 'id' | 'nextWatering' | 'userId'>) => void;
};

type Step = 'upload' | 'identifying' | 'confirm';

export function AddPlantDialog({ children, open, onOpenChange, onPlantAdded }: AddPlantDialogProps) {
  const [step, setStep] = useState<Step>('upload');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [identificationResult, setIdentificationResult] = useState<PlantIdentificationResult | null>(null);
  const [plantName, setPlantName] = useState('');
  const { toast } = useToast();

  const imagePreviewUrl = useMemo(() => {
    if (imageFile) {
      return URL.createObjectURL(imageFile);
    }
    return null;
  }, [imageFile]);
  
  const resetState = () => {
    setStep('upload');
    setImageFile(null);
    setIdentificationResult(null);
    setPlantName('');
  };

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      resetState();
    }
    onOpenChange(isOpen);
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImageFile(file);
    }
  };

  const handleIdentify = async () => {
    if (!imageFile) return;

    setStep('identifying');

    const reader = new FileReader();
    reader.readAsDataURL(imageFile);
    reader.onload = async () => {
      const photoDataUri = reader.result as string;
      try {
        const result = await identifyPlantFromImage({ photoDataUri });
        setIdentificationResult(result.plantIdentification);
        setPlantName(result.plantIdentification.commonName);
        setStep('confirm');
      } catch (error) {
        console.error('Plant identification failed:', error);
        toast({
          variant: 'destructive',
          title: 'Identification Failed',
          description: 'Could not identify the plant. Please try another image.',
        });
        setStep('upload');
      }
    };
    reader.onerror = (error) => {
        console.error('Error reading file:', error);
        toast({
          variant: 'destructive',
          title: 'File Error',
          description: 'There was an issue reading your image file.',
        });
        setStep('upload');
    };
  };

  const handleSavePlant = () => {
    if (!identificationResult || !plantName || !imagePreviewUrl) return;

    onPlantAdded({
      name: plantName,
      scientificName: identificationResult.scientificName,
      image: imagePreviewUrl,
      imageHint: `${plantName} plant`,
      care: {
        watering: 'Water when the top inch of soil feels dry.',
        light: 'Most houseplants prefer bright, indirect light.',
        soil: 'Use a well-draining potting mix.',
      },
      wateringSchedule: 'average',
    });
    handleOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
            {step !== 'upload' && (
                <Button variant="ghost" size="icon" className="absolute left-4 top-4 h-6 w-6" onClick={() => {
                    setStep('upload');
                    setIdentificationResult(null);
                }}>
                    <ArrowLeft className="h-4 w-4" />
                </Button>
            )}
          <DialogTitle className="font-headline text-2xl text-center">Add a New Plant</DialogTitle>
        </DialogHeader>
        
        {step === 'upload' && (
          <div>
            <DialogDescription className="text-center mb-4">
              Upload a clear photo of your plant to identify it.
            </DialogDescription>
            <Card className="flex items-center justify-center p-6 border-2 border-dashed">
                <div className="text-center space-y-2">
                    {imagePreviewUrl ? (
                        <div className="relative w-48 h-48 mx-auto">
                            <Image src={imagePreviewUrl} alt="Plant preview" fill className="rounded-md object-cover" />
                        </div>
                    ) : (
                        <Camera className="mx-auto h-12 w-12 text-muted-foreground" />
                    )}
                    <div className="pt-2">
                        <Label htmlFor="plant-image" className="cursor-pointer text-primary hover:underline font-semibold">
                            {imageFile ? "Choose another image" : "Choose an image"}
                        </Label>
                        <Input id="plant-image" type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                    </div>
                </div>
            </Card>
            <DialogFooter className="mt-6">
              <Button onClick={handleIdentify} disabled={!imageFile} className="w-full" variant="default">
                <Wand2 className="mr-2 h-4 w-4" /> Identify Plant
              </Button>
            </DialogFooter>
          </div>
        )}

        {step === 'identifying' && (
          <div className="flex flex-col items-center justify-center space-y-4 p-8">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="text-muted-foreground">Identifying your plant...</p>
          </div>
        )}

        {step === 'confirm' && identificationResult && (
          <div className="space-y-4">
            <p className="text-sm text-center text-muted-foreground">We think your plant is a...</p>
            <h3 className="text-2xl font-bold font-headline text-center">{identificationResult.commonName}</h3>
            <p className="text-sm text-center text-muted-foreground italic">{identificationResult.scientificName}</p>
            <div className="relative w-48 h-48 mx-auto rounded-full overflow-hidden border-4 border-secondary">
              {imagePreviewUrl && <Image src={imagePreviewUrl} alt="Plant preview" fill className="object-cover" />}
            </div>
            <div className="space-y-2 pt-2">
              <Label htmlFor="plant-name">Plant's Nickname</Label>
              <Input
                id="plant-name"
                value={plantName}
                onChange={(e) => setPlantName(e.target.value)}
                placeholder="e.g., Monty the Monstera"
              />
            </div>
            <DialogFooter className="mt-6">
              <Button onClick={handleSavePlant} className="w-full">Save Plant</Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
