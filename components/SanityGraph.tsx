import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

interface SanityGraphProps {
  sanity: number;
}

const SanityGraph: React.FC<SanityGraphProps> = ({ sanity }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [data, setData] = useState<number[]>(new Array(50).fill(50));

  // Update data loop to simulate heartbeat
  useEffect(() => {
    const interval = setInterval(() => {
      setData(prev => {
        const newData = [...prev.slice(1)];
        
        // Jitter intensity increases as sanity decreases
        const stressFactor = (100 - sanity) / 100; // 0 to 1
        const baseJitter = Math.random() * 10 * stressFactor;
        
        // Occasional spike simulating heartbeat
        const isBeat = Math.random() > 0.9;
        const beatValue = isBeat ? (50 + (Math.random() * 40 * (stressFactor + 0.2))) : (50 + baseJitter - (baseJitter/2));

        newData.push(beatValue);
        return newData;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [sanity]);

  // Draw logic
  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    const width = 300;
    const height = 60;

    // Scales
    const xScale = d3.scaleLinear()
      .domain([0, data.length - 1])
      .range([0, width]);

    const yScale = d3.scaleLinear()
      .domain([0, 100])
      .range([height, 0]);

    // Line generator
    const line = d3.line<number>()
      .x((d, i) => xScale(i))
      .y(d => yScale(d))
      .curve(d3.curveBasis); // Smooth curve

    svg.selectAll("*").remove();

    // Path
    svg.append("path")
      .datum(data)
      .attr("fill", "none")
      .attr("stroke", sanity < 30 ? "#ef4444" : "#22c55e") // Red if low sanity, Green otherwise
      .attr("stroke-width", 2)
      .attr("d", line);
      
    // Overlay gradient for "fading" history
    const gradient = svg.append("defs")
      .append("linearGradient")
      .attr("id", "fade-grad")
      .attr("x1", "0%")
      .attr("y1", "0%")
      .attr("x2", "100%")
      .attr("y2", "0%");
      
    gradient.append("stop").attr("offset", "0%").attr("stop-color", "black").attr("stop-opacity", 1);
    gradient.append("stop").attr("offset", "20%").attr("stop-color", "black").attr("stop-opacity", 0);

    svg.append("rect")
        .attr("width", width)
        .attr("height", height)
        .attr("fill", "url(#fade-grad)");

  }, [data, sanity]);

  return (
    <div className="w-full bg-black border border-zinc-800 rounded p-2 overflow-hidden relative">
        <div className="absolute top-1 left-2 text-xs uppercase tracking-widest text-zinc-500">
            Bio-Monitor (BPM)
        </div>
      <svg ref={svgRef} width="100%" height="60" viewBox="0 0 300 60" preserveAspectRatio="none" />
    </div>
  );
};

export default SanityGraph;