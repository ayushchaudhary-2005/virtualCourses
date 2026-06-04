import React from 'react';
import { FaStar } from "react-icons/fa6";
import { getMediaUrl } from "../utils/media.js";
import { useNavigate } from 'react-router-dom';

function Card({ thumbnail, title, category, price, id }) {
  const navigate=useNavigate();
  return (
    <div className='max-w-sm w-full bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 border border-gray-300 cursor-pointer' onClick={()=>navigate(`/viewcourse/${id}`)}>

      {/* Image */}
      <img
        src={getMediaUrl(thumbnail)}
        alt=""
        className='w-full h-48 object-cover'
      />

      {/* Content */}
      <div className='p-5 space-y-2'>

        {/* Title */}
        <h2 className='text-lg font-semibold text-gray-900'>
          {title}
        </h2>

        {/* Category */}
        <span className='px-2 py-0.5 bg-gray-100 rounded-full text-gray-700 capitalize'>
          {category}
        </span>

        {/* Price + Rating */}
        <div className='flex justify-between text-sm text-gray-600 mt-3 px-[10px]'>

          {/* Price */}
          <span className='font-semibold text-gray-800'>
            {price}
          </span>

          {/* Rating */}
          <span className='flex items-center gap-1'>
            <FaStar className='text-yellow-500' />
            5
          </span>

        </div>

      </div>

    </div>
  );
}

export default Card;
