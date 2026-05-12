// src/pages/features/DiseaseDetection.jsx
import React, { useState, useRef } from "react";
import { Camera, Upload, Zap, ImageIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

// -------------------- Image Uploader --------------------
const ImageUploader = ({ onImageUpload, maxFiles = 3, maxSizeInMB = 10 }) => {
  const [images, setImages] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef();

  const handleFileSelect = (files) => {
    const fileArray = Array.from(files);
    const validFiles = fileArray.filter(
      (file) =>
        file.type.startsWith("image/") &&
        file.size / (1024 * 1024) <= maxSizeInMB
    );

    const remainingSlots = maxFiles - images.length;
    const newImages = validFiles.slice(0, remainingSlots).map((file) => ({
      file,
      url: URL.createObjectURL(file),
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
    }));

    const updatedImages = [...images, ...newImages];
    setImages(updatedImages);
    onImageUpload(updatedImages);
  };

  const removeImage = (imageId) => {
    const imageToRemove = images.find((img) => img.id === imageId);
    if (imageToRemove) URL.revokeObjectURL(imageToRemove.url);

    const updatedImages = images.filter((img) => img.id !== imageId);
    setImages(updatedImages);
    onImageUpload(updatedImages);
  };

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <div
        className={`border-2 border-dashed rounded-xl p-12 text-center transition-all duration-200 cursor-pointer ${
          isDragging
            ? "border-green-500 bg-green-50 dark:bg-green-950/20 scale-105"
            : "border-gray-300 dark:border-gray-600 hover:border-green-400 hover:bg-green-50/50 dark:hover:bg-green-950/10"
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFileSelect(e.dataTransfer.files);
        }}
        onClick={() => fileInputRef.current.click()}
      >
        <div className="space-y-4">
          <div className="relative">
            <Camera className="h-20 w-20 mx-auto text-green-500 mb-4" />
            <div className="absolute -top-2 -right-2 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center animate-bounce">
              <Zap className="h-4 w-4 text-white" />
            </div>
          </div>
          <h3 className="text-xl font-semibold mb-2">Upload Crop Image</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Drag & drop your crop images here, or click to browse
          </p>
          <div className="flex items-center justify-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <ImageIcon className="h-4 w-4" />
            <span>
              Supports: JPG, PNG, WebP • Max {maxFiles} images • {maxSizeInMB}MB each
            </span>
          </div>
          <Button variant="outline" className="mt-4" size="lg">
            <Upload className="w-5 h-5 mr-2" />
            Choose Images
          </Button>
        </div>
      </div>

      <input
        type="file"
        multiple
        accept="image/*"
        ref={fileInputRef}
        onChange={(e) => handleFileSelect(e.target.files)}
        className="hidden"
      />

      {/* Preview */}
      {images.length > 0 && (
        <div className="space-y-4">
          <h4 className="font-semibold">
            Uploaded Images ({images.length}/{maxFiles})
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {images.map((image) => (
              <div key={image.id} className="relative group">
                <div className="aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden border-2 border-gray-200 dark:border-gray-700">
                  <img
                    src={image.url}
                    alt={image.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 rounded-lg flex items-center justify-center">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeImage(image.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 bg-red-500 hover:bg-red-600 text-white rounded-full p-2"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-xs text-gray-500 truncate mt-2">{image.name}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// -------------------- Main Component --------------------
const DiseaseDetection = () => {
  const [uploadedImages, setUploadedImages] = useState([]);
  const [selectedCrop, setSelectedCrop] = useState("wheat");
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);

  const analyzeImages = async () => {
    if (uploadedImages.length === 0) return;

    setIsAnalyzing(true);
    setAnalysisProgress(0);
    setAnalysisResult(null);

    // Progress simulation
    for (let i = 0; i <= 100; i += 25) {
      await new Promise((r) => setTimeout(r, 400));
      setAnalysisProgress(i);
    }

    try {
      const formData = new FormData();
      formData.append("image", uploadedImages[0].file); // Currently sending first image only

      const endpoint =
        selectedCrop === "wheat"
          ? "http://127.0.0.1:5002/predict/wheat"
          : "http://127.0.0.1:5002/predict/paddy";

      const response = await fetch(endpoint, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Server error");

      const result = await response.json();
      setAnalysisResult(result);
    } catch (error) {
      console.error(error);
      setAnalysisResult({ error: "Analysis failed. Please try again." });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>AI Crop Disease Detection</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Crop Selector */}
          <div>
            <label className="block mb-2 font-semibold">Select Crop</label>
            <select
              value={selectedCrop}
              onChange={(e) => setSelectedCrop(e.target.value)}
              className="border rounded-md p-2 w-60"
            >
              <option value="wheat">Wheat</option>
              <option value="paddy">Rice</option>
            </select>
          </div>

          {/* Image Uploader */}
          <ImageUploader onImageUpload={setUploadedImages} />

          {/* Analyze Button */}
          <Button
            onClick={analyzeImages}
            disabled={uploadedImages.length === 0 || isAnalyzing}
            className="w-full"
          >
            {isAnalyzing ? "Analyzing..." : "Get AI Disease Analysis"}
          </Button>

          {/* Progress Bar */}
          {isAnalyzing && <Progress value={analysisProgress} className="w-full" />}

          {/* Analysis Result */}
          {analysisResult && (
            <div className="mt-6 p-4 border rounded-lg bg-gray-50 dark:bg-gray-800">
              {analysisResult.error ? (
                <p className="text-red-600">{analysisResult.error}</p>
              ) : (
                <>
                  <h3 className="text-lg font-bold mb-2">Detected Disease</h3>
                  <p className="mb-2">{analysisResult.disease}</p>
                  <h3 className="text-lg font-bold mb-2">Solution</h3>
                  <pre className="whitespace-pre-wrap text-sm text-gray-700 dark:text-gray-300">
                    {analysisResult.solution}
                  </pre>
                </>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default DiseaseDetection;