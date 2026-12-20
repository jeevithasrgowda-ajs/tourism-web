import { Link } from 'react-router-dom';
import { AtSign, Camera as Instagram, Clock, Mail, MapPin, Phone, PlayCircle as Youtube, ThumbsUp as Facebook } from 'lucide-react';
import Logo from './Logo.jsx';

const socials = [
  { label: 'Instagram', href: 'https://www.instagram.com/', Icon: Instagram },
  { label: 'Facebook', href: 'https://www.facebook.com/', Icon: Facebook },
  { label: 'YouTube', href: 'https://www.youtube.com/', Icon: Youtube },
  { label: 'X (Twitter)', href: 'https://x.com/', Icon: AtSign },
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo light />
          <p>
            One friendly place to discover Mysuru and Kodagu — its stories, flavours, crafts and the people behind
            them.
          </p>
          <div className="socials" aria-label="Social media links">
            {socials.map(({ label, href, Icon }) => (
              <a key={label} href={href} target="_blank" rel="noreferrer noopener" aria-label={label} title={label}>
                <Icon size={18} />
              </a>
            ))}
          </div>
        </div>

        <div className="footer-col">
          <h4>Explore</h4>
          <ul>
            <li><Link to="/places">Tourist places</Link></li>
            <li><Link to="/businesses">Local businesses</Link></li>
            <li><Link to="/places?category=Waterfalls">Waterfalls</Link></li>
            <li><Link to="/businesses?category=Restaurants%20%26%20Cafes">Restaurants &amp; cafes</Link></li>
            <li><Link to="/businesses?category=Handicraft%20Stores">Handicraft stores</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Plan your visit</h4>
          <ul>
            <li><Link to="/dashboard">My dashboard</Link></li>
            <li><Link to="/favourites">Favourites</Link></li>
            <li><Link to="/help">Help &amp; FAQ</Link></li>
            <li><Link to="/about">About us</Link></li>
            <li><Link to="/admin/login">Admin portal</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Reach us</h4>
          <ul className="footer-contact">
            <li><MapPin size={16} /> Mysuru &amp; Kodagu, Karnataka, India</li>
            <li><Phone size={16} /> <a href="tel:+918210000000">+91 821 000 0000</a></li>
            <li><Mail size={16} /> <a href="mailto:hello@slbtp.in">hello@slbtp.in</a></li>
            <li><Clock size={16} /> Support desk: Mon–Sat, 9 AM – 6 PM</li>
          </ul>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>© {new Date().getFullYear()} Smart Local Tourism Business Portal. All rights reserved.</p>
        <p>Built with care for travellers, hosts and local businesses.</p>
      </div>
    </footer>
  );
}
