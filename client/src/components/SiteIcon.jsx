import { FiCode, FiSearch, FiShare2, FiTarget, FiEye, FiHeart, FiAward, FiUsers, FiGlobe, FiTrendingUp, FiMapPin, FiPhone, FiMail, FiClock, FiVideo, FiLayers, FiMessageSquare, FiRefreshCw, FiLinkedin, FiTwitter, FiInstagram, FiGithub } from 'react-icons/fi';

const icons = { FiCode, FiSearch, FiShare2, FiTarget, FiEye, FiHeart, FiAward, FiUsers, FiGlobe, FiTrendingUp, FiMapPin, FiPhone, FiMail, FiClock, FiVideo, FiLayers, FiMessageSquare, FiRefreshCw, FiLinkedin, FiTwitter, FiInstagram, FiGithub };

export default function SiteIcon({ name, ...props }) {
  const Icon = Object.hasOwn(icons, name) ? icons[name] : FiCode;
  return <Icon {...props} />;
}
