import React, { useState, useEffect, useRef } from 'react';
import * as fabric from 'fabric';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Type, Image as ImageIcon, Palette, Upload } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

export const DesignStudio = () => {
  const canvasRef = useRef(null);
  const [canvas, setCanvas] = useState(null);
  const [category, setCategory] = useState('T-shirt');
  const [sellingPrice, setSellingPrice] = useState(800);
  const [designType, setDesignType] = useState('Print');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fabricCanvas = new fabric.Canvas(canvasRef.current, {
      width: 600,
      height: 700,
      backgroundColor: '#FAFAFA'
    });

    const imageUrl = 'https://images.unsplash.com/photo-1620799139507-2a76f79a2f4d';
    fabric.Image.fromURL(imageUrl, (img) => {
      img.set({
        scaleX: 600 / img.width,
        scaleY: 700 / img.height,
        selectable: false,
        evented: false
      });
      fabricCanvas.setBackgroundImage(img, fabricCanvas.renderAll.bind(fabricCanvas));
    }, { crossOrigin: 'anonymous' });

    setCanvas(fabricCanvas);

    return () => {
      fabricCanvas.dispose();
    };
  }, []);

  const addText = () => {
    if (!canvas) return;
    const text = new fabric.IText('Your Text', {
      left: 100,
      top: 100,
      fontFamily: 'Cabinet Grotesk',
      fontSize: 40,
      fill: '#0A0A0A',
      fontWeight: 'bold'
    });
    canvas.add(text);
    canvas.setActiveObject(text);
  };

  const addImage = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        fabric.Image.fromURL(event.target.result, (img) => {
          img.set({
            left: 150,
            top: 150,
            scaleX: 0.3,
            scaleY: 0.3
          });
          canvas.add(img);
          canvas.setActiveObject(img);
        });
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const changeColor = (color) => {
    if (!canvas) return;
    const activeObject = canvas.getActiveObject();
    if (activeObject) {
      if (activeObject.type === 'i-text') {
        activeObject.set('fill', color);
      } else {
        activeObject.set('fill', color);
      }
      canvas.renderAll();
    }
  };

  const deleteSelected = () => {
    if (!canvas) return;
    const activeObject = canvas.getActiveObject();
    if (activeObject) {
      canvas.remove(activeObject);
      canvas.renderAll();
    }
  };

  const publishDesign = async () => {
    if (sellingPrice < 800) {
      toast.error('Selling price must be at least ₹800');
      return;
    }

    setLoading(true);
    try {
      const designData = canvas.toJSON();
      const imageData = canvas.toDataURL({ format: 'png', quality: 0.8 });

      const productData = {
        category,
        designData,
        images: [imageData],
        sellingPrice: parseFloat(sellingPrice)
      };

      await axios.post(`${BACKEND_URL}/api/products`, productData, {
        withCredentials: true
      });

      toast.success('Design published successfully! Waiting for manufacturer approval.');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to publish design');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background/90 backdrop-blur-xl border-b border-border/40 py-4">
        <div className="px-6 md:px-12 lg:px-24 flex justify-between items-center">
          <h1 className="text-2xl lg:text-3xl tracking-tighter font-bold uppercase">
            DESIGN STUDIO
          </h1>
          <Button
            onClick={() => navigate('/dashboard')}
            className="rounded-none bg-transparent border border-border text-foreground hover:bg-secondary px-6 py-3 uppercase tracking-[0.1em] text-sm font-bold transition-all"
            data-testid="back-to-dashboard-button"
          >
            BACK
          </Button>
        </div>
      </header>

      <div className="px-6 md:px-12 lg:px-24 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="border border-border bg-[#FAFAFA] relative overflow-hidden shadow-inner" data-testid="canvas-container">
              <canvas ref={canvasRef} />
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-background border border-border p-6">
              <h3 className="text-xl tracking-tight font-medium mb-4 uppercase">
                SETTINGS
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">
                    CATEGORY
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full border-b border-border bg-transparent px-0 py-3 focus:outline-none focus:border-primary transition-colors"
                    data-testid="category-select"
                  >
                    <option value="T-shirt">T-shirt</option>
                    <option value="Jeans">Jeans</option>
                    <option value="Kurti">Kurti</option>
                    <option value="Top">Top</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">
                    DESIGN TYPE
                  </label>
                  <select
                    value={designType}
                    onChange={(e) => setDesignType(e.target.value)}
                    className="w-full border-b border-border bg-transparent px-0 py-3 focus:outline-none focus:border-primary transition-colors"
                    data-testid="design-type-select"
                  >
                    <option value="Print">Print</option>
                    <option value="Embroidery">Embroidery</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">
                    SELLING PRICE (MIN ₹800)
                  </label>
                  <Input
                    type="number"
                    min="800"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(e.target.value)}
                    className="rounded-none border-b border-border bg-transparent px-0 py-4 focus-visible:ring-0 focus-visible:border-primary transition-colors"
                    data-testid="selling-price-input"
                  />
                </div>
              </div>
            </div>

            <div className="bg-background border border-border p-6">
              <h3 className="text-xl tracking-tight font-medium mb-4 uppercase">
                TOOLS
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <Button
                  onClick={addText}
                  className="rounded-none hover:bg-secondary uppercase tracking-[0.1em] text-xs font-bold flex items-center gap-2 justify-center py-4"
                  variant="ghost"
                  data-testid="add-text-button"
                >
                  <Type className="w-4 h-4" />
                  TEXT
                </Button>

                <Button
                  onClick={addImage}
                  className="rounded-none hover:bg-secondary uppercase tracking-[0.1em] text-xs font-bold flex items-center gap-2 justify-center py-4"
                  variant="ghost"
                  data-testid="add-image-button"
                >
                  <ImageIcon className="w-4 h-4" />
                  IMAGE
                </Button>

                <Button
                  onClick={() => changeColor('#FF0000')}
                  className="rounded-none hover:bg-secondary uppercase tracking-[0.1em] text-xs font-bold flex items-center gap-2 justify-center py-4"
                  variant="ghost"
                  data-testid="color-red-button"
                >
                  <div className="w-4 h-4 bg-red-600"></div>
                  RED
                </Button>

                <Button
                  onClick={() => changeColor('#0000FF')}
                  className="rounded-none hover:bg-secondary uppercase tracking-[0.1em] text-xs font-bold flex items-center gap-2 justify-center py-4"
                  variant="ghost"
                  data-testid="color-blue-button"
                >
                  <div className="w-4 h-4 bg-blue-600"></div>
                  BLUE
                </Button>

                <Button
                  onClick={() => changeColor('#00FF00')}
                  className="rounded-none hover:bg-secondary uppercase tracking-[0.1em] text-xs font-bold flex items-center gap-2 justify-center py-4"
                  variant="ghost"
                  data-testid="color-green-button"
                >
                  <div className="w-4 h-4 bg-green-600"></div>
                  GREEN
                </Button>

                <Button
                  onClick={() => changeColor('#000000')}
                  className="rounded-none hover:bg-secondary uppercase tracking-[0.1em] text-xs font-bold flex items-center gap-2 justify-center py-4"
                  variant="ghost"
                  data-testid="color-black-button"
                >
                  <div className="w-4 h-4 bg-black"></div>
                  BLACK
                </Button>

                <Button
                  onClick={deleteSelected}
                  className="rounded-none bg-destructive text-destructive-foreground hover:bg-destructive/90 uppercase tracking-[0.1em] text-xs font-bold col-span-2 py-4"
                  data-testid="delete-selected-button"
                >
                  DELETE SELECTED
                </Button>
              </div>
            </div>

            <Button
              onClick={publishDesign}
              disabled={loading}
              className="w-full rounded-none bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-6 uppercase tracking-[0.1em] text-sm font-bold transition-all"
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
