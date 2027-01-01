import React from 'react';
import{brandName,brandTagline,currentBrand}from'../shared/brand.js';
export function BrandMark({className='',inverse=false}){return <svg className={'gg-brand-mark '+className} viewBox="520 270 600 675" aria-hidden="true" focusable="false"><image href={inverse?'/branding/gg-consult-white-blue.png':'/branding/gg-consult-blue.png'} x="0" y="0" width="1600" height="1600"/></svg>}
export default function BrandLogo({href='/',name=brandName,label=brandTagline,className=''}){return <a href={href} className={'gg-brand '+className} aria-label={currentBrand(name)+' — '+label}><BrandMark/><span className="gg-brand-copy"><strong>{currentBrand(name)}</strong><small>{label}</small></span></a>}
