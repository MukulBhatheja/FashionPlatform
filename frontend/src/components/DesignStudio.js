import React, { useState, useEffect, useRef, useCallback } from 'react';
import * as fabric from 'fabric';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Type, Image as ImageIcon, Trash2, Circle } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const COLORS = [
  { name: 'Black', hex: '#000000' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Red', hex: '#EF4444' },
  { name: 'Blue', hex: '#3B82F6' },
  { name: 'Green', hex: '#22C55E' },
  { name: 'Yellow', hex: '#EAB308' },
  { name: 'Purple', hex: '#A855F7' },
  { name: 'Pink', hex: '#EC4899' },
];

const CATEGORY_IMAGES = {
  'T-shirt': 'https://images.unsplash.com/photo-1620799139507-2a76f79a2f4d?w=600&h=700&fit=crop',
  'Jeans': 'https://images.pexels.com/photos/1082529/pexels-photo-1082529.jpeg?auto=compress&w=600&h=700&fit=crop',
  'Kurti': 'https://images.pexels.com/photos/2220316/pexels-photo-2220316.jpeg?auto=compress&w=600&h=700&fit=crop',
  'Top': 'https://images.pexels.com/photos/8532616/pexels-photo-8532616.jpeg?auto=compress&w=600&h=700&fit=crop',
};

export const DesignStudio = () => {
  const canvasRef = useRef(null);
  const fabricRef = useRef(null);
  const [category, setCategory] = useState('T-shirt');
  const [sellingPrice, setSellingPrice] = useState(1200);
  const [designType, setDesignType] = useState('Print');
  const [loading, setLoading] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const loadBackgroundImage = useCallback(async (fabricCanvas, cat) => {
    const imageUrl = CATEGORY_IMAGES[cat] || CATEGORY_IMAGES['T-shirt'];
    try {
      const img = await fabric.FabricImage.fromURL(imageUrl, { crossOrigin: 'anonymous' });
      img.set({
        scaleX: 600 / img.width,
        scaleY: 700 / img.height,
        selectable: false,
        evented: false,
      });
      fabricCanvas.backgroundImage = img;
      fabricCanvas.renderAll();
    } catch (err) {
      console.warn('Could not load background image', err);
      fabricCanvas.backgroundColor = '#FAFAFA';
      fabricCanvas.renderAll();
    }
  }, []);

  useEffect(() => {
    if (fabricRef.current) return;

    const fabricCanvas = new fabric.Canvas(canvasRef.current, {
      width: 600,
      height: 700,
      backgroundColor: '#FAFAFA',
    });
    fabricRef.current = fabricCanvas;
    loadBackgroundImage(fabricCanvas, category);
    setCanvasReady(true);

    return () => {
      fabricCanvas.dispose();
      fabricRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (fabricRef.current && canvasReady) {
      loadBackgroundImage(fabricRef.current, category);
    }
  }, [category, canvasReady, loadBackgroundImage]);

  const addText = () => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const text = new fabric.IText('Your Text', {
      left: 150,
      top: 250,
      fontFamily: 'Cabinet Grotesk, sans-serif',
      fontSize: 42,
      fill: '#0A0A0A',
      fontWeight: 'bold',
    });
    canvas.add(text);
    canvas.setActiveObject(text);
    canvas.renderAll();
  };

  const addImage = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const img = await fabric.FabricImage.fromURL(event.target.result);
          const maxSize = 200;
          const scale = Math.min(maxSize / img.width, maxSize / img.height);
          img.set({ left: 150, top: 200, scaleX: scale, scaleY: scale });
          fabricRef.current.add(img);
          fabricRef.current.setActiveObject(img);
          fabricRef.current.renderAll();
        } catch (err) {
          toast.error('Failed to add image');
        }
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const changeColor = (hex) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const obj = canvas.getActiveObject();
    if (obj) {
      obj.set('fill', hex);
      canvas.renderAll();
    }
  };

  const deleteSelected = () => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const obj = canvas.getActiveObject();
    if (obj) {
      canvas.remove(obj);
      canvas.renderAll();
    }
  };

  const publishDesign = async () => {
    const price = parseFloat(sellingPrice);
    if (isNaN(price) || price < 800) {
      toast.error('Selling price must be at least 800');
      return;
    }

    setLoading(true);
    try {
      const canvas = fabricRef.current;
      const designData = canvas.toJSON();
      const imageData = canvas.toDataURL({ format: 'png', quality: 0.6 });

      await axios.post(
        `${BACKEND_URL}/api/products`,
        { category, designData, images: [imageData], sellingPrice: price },
        { withCredentials: true }
      );

      toast.success('Design published! Waiting for manufacturer approval.');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to publish design');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background animate-in">
      <div className="px-6 md:px-12 lg:px-24 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Canvas */}
          <div className="lg:col-span-2">
            <p className="text-xs tracking-[0.2em] uppercase font-bold text-muted-foreground mb-4">CANVAS</p>
            <div className="border border-border bg-[#FAFAFA] relative overflow-hidden shadow-inner inline-block" data-testid="canvas-container">
              <canvas ref={canvasRef} />
            </div>
          </div>

          {/* Controls */}
          <div className="space-y-6">
            {/* Settings */}
            <div className="border border-border p-6">
              <h3 className="text-xs tracking-[0.2em] uppercase font-bold text-muted-foreground mb-6">SETTINGS</h3>
              <div className="space-y-5">
                <div>
                  <label className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">CATEGORY</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full border-b border-border bg-transparent px-0 py-3 focus:outline-none focus:border-primary transition-colors text-sm"
                    data-testid="category-select"
                  >
                    <option value="T-shirt">T-shirt</option>
                    <option value="Jeans">Jeans</option>
                    <option value="Kurti">Kurti</option>
                    <option value="Top">Top</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">DESIGN TYPE</label>
                  <select
                    value={designType}
                    onChange={(e) => setDesignType(e.target.value)}
                    className="w-full border-b border-border bg-transparent px-0 py-3 focus:outline-none focus:border-primary transition-colors text-sm"
                    data-testid="design-type-select"
                  >
                    <option value="Print">Print</option>
                    <option value="Embroidery">Embroidery</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">SELLING PRICE (MIN 800)</label>
                  <Input
                    type="number"
                    min="800"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(e.target.value)}
                    className="rounded-none border-b border-border bg-transparent px-0 py-4 focus-visible:ring-0 focus-visible:border-primary"
                    data-testid="selling-price-input"
                  />
                </div>
              </div>
            </div>

            {/* Tools */}
            <div className="border border-border p-6">
              <h3 className="text-xs tracking-[0.2em] uppercase font-bold text-muted-foreground mb-6">TOOLS</h3>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <Button onClick={addText} variant="ghost" className="rounded-none hover:bg-secondary uppercase tracking-[0.1em] text-xs font-bold flex items-center gap-2 justify-center py-4 border border-border" data-testid="add-text-button">
                  <Type className="w-4 h-4" /> TEXT
                </Button>
                <Button onClick={addImage} variant="ghost" className="rounded-none hover:bg-secondary uppercase tracking-[0.1em] text-xs font-bold flex items-center gap-2 justify-center py-4 border border-border" data-testid="add-image-button">
                  <ImageIcon className="w-4 h-4" /> IMAGE
                </Button>
              </div>

              {/* Color Swatches */}
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-3">COLORS</p>
              <div className="flex flex-wrap gap-2 mb-4">
                {COLORS.map((c) => (
                  <button
                    key={c.hex}
                    onClick={() => changeColor(c.hex)}
                    className="w-8 h-8 border border-border hover:scale-110 transition-transform"
                    style={{ backgroundColor: c.hex }}
                    title={c.name}
                    data-testid={`color-${c.name.toLowerCase()}-button`}
                  />
                ))}
              </div>

              <Button onClick={deleteSelected} className="w-full rounded-none bg-destructive text-destructive-foreground hover:bg-destructive/90 uppercase tracking-[0.1em] text-xs font-bold py-4" data-testid="delete-selected-button">
                <Trash2 className="w-4 h-4 mr-2" /> DELETE SELECTED
              </Button>
            </div>

            {/* Publish */}
            <Button
              onClick={publishDesign}
              disabled={loading}
              className="w-full rounded-none bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-6 uppercase tracking-[0.1em] text-sm font-bold transition-all hover:-translate-y-1 hover:shadow-xl"
              data-testid="publish-design-button"
            >
              {loading ? 'PUBLISHING...' : 'PUBLISH DESIGN'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DesignStudio;
