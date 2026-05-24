import { Link } from 'react-router-dom';
import { Icon, Heart, TruckLogo } from '../icons';

export default function Footer() {
  return (
    <footer className="bg-secondary text-gray-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center text-white">
              <TruckLogo size="md" className="text-white" />
            </div>
            <div className="font-display font-bold text-2xl text-white">TruckConnect</div>
          </div>
          <p className="text-sm text-gray-400 max-w-md">
            India's smartest freight platform — connecting truck owners with cargo
            senders. No खाली वापसी, सस्ता माल भाड़ा, live tracking, सब कुछ एक जगह।
          </p>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-3 text-sm uppercase tracking-wide">For Truckers</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/register" className="hover:text-primary">Become Trucker</Link></li>
            <li><Link to="/owner/post-trip" className="hover:text-primary">Post Trip</Link></li>
            <li><Link to="#" className="hover:text-primary">Trucker Resources</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-3 text-sm uppercase tracking-wide">For Shippers</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/search" className="hover:text-primary">Find Trucks</Link></li>
            <li><Link to="/register" className="hover:text-primary">Send Cargo</Link></li>
            <li><Link to="#" className="hover:text-primary">Pricing</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-gray-500">
          <p className="inline-flex items-center gap-1 flex-wrap justify-center sm:justify-end">
            © {new Date().getFullYear()} TruckConnect. Made with
            <Icon icon={Heart} size="sm" className="text-primary fill-primary" />
            for India's transport ecosystem.
          </p>
          <div className="flex gap-4">
            <Link to="#" className="hover:text-primary">Privacy</Link>
            <Link to="#" className="hover:text-primary">Terms</Link>
            <Link to="#" className="hover:text-primary">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
