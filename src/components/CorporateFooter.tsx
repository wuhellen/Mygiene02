import React from 'react';
import { Mail, Phone, MapPin, ExternalLink } from 'lucide-react';

export function CorporateFooter() {
  return (
    <footer className="bg-slate-900 text-white mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Information */}
          <div className="space-y-4">
            <div>
              <h3 className="text-xl font-semibold text-green-400 mb-2">Mygiene.ie</h3>
              <p className="text-gray-300 text-sm leading-relaxed">
                Ireland's leading HACCP+ certification platform, providing comprehensive food safety training and compliance solutions for the food service industry.
              </p>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-400">
              <MapPin className="h-4 w-4 flex-shrink-0" />
              <span>Dublin, Ireland</span>
            </div>
          </div>

          {/* HACCP+ Platform */}
          <div className="space-y-4">
            <h4 className="font-semibold text-green-400">HACCP+ Platform</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>• Level 1 Basic Certification (€15/month)</li>
              <li>• Level 2 Advanced Training (€25/month)</li>
              <li>• Level 3 Premium Solution (€100/month)</li>
              <li>• Temperature Monitoring</li>
              <li>• Compliance Tracking</li>
              <li>• Digital Certificates</li>
            </ul>
          </div>

          {/* Services */}
          <div className="space-y-4">
            <h4 className="font-semibold text-green-400">Our Services</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>• Staff Training & Certification</li>
              <li>• Business Onboarding</li>
              <li>• Compliance Monitoring</li>
              <li>• Temperature Logging Systems</li>
              <li>• Delivery Tracking</li>
              <li>• Automated Billing & Invoicing</li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div className="space-y-4">
            <h4 className="font-semibold text-green-400">Contact & Support</h4>
            <div className="space-y-3 text-sm">
              <div className="flex items-center space-x-2 text-gray-300">
                <Mail className="h-4 w-4 flex-shrink-0" />
                <a href="mailto:support@mygiene.ie" className="hover:text-green-400 transition-colors break-all">
                  support@mygiene.ie
                </a>
              </div>
              <div className="flex items-center space-x-2 text-gray-300">
                <Mail className="h-4 w-4 flex-shrink-0" />
                <a href="mailto:admin@mygiene.ie" className="hover:text-green-400 transition-colors break-all">
                  admin@mygiene.ie
                </a>
              </div>
              <div className="flex items-center space-x-2 text-gray-300">
                <Phone className="h-4 w-4 flex-shrink-0" />
                <span>Email support available</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-gray-700 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-sm text-gray-400">
              <p>&copy; {new Date().getFullYear()} Mygiene.ie - All rights reserved.</p>
              <p className="mt-1">Committed to food safety excellence across Ireland</p>
            </div>
            
            <div className="flex flex-wrap items-center space-x-6 text-sm">
              <a 
                href="mailto:support@mygiene.ie?subject=Privacy Policy Request" 
                className="text-gray-400 hover:text-green-400 transition-colors"
              >
                Privacy Policy
              </a>
              <a 
                href="mailto:support@mygiene.ie?subject=Terms of Service Request" 
                className="text-gray-400 hover:text-green-400 transition-colors"
              >
                Terms of Service
              </a>
              <a 
                href="mailto:admin@mygiene.ie?subject=Business Inquiry" 
                className="text-gray-400 hover:text-green-400 transition-colors flex items-center space-x-1"
              >
                <span>Business Inquiries</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>

        {/* Compliance Notice */}
        <div className="border-t border-gray-700 mt-6 pt-6">
          <div className="text-center text-xs text-gray-500">
            <p>HACCP+ Platform - Fully compliant with Irish Food Safety Authority standards</p>
            <p className="mt-1">Supporting restaurants, cafés, and food service businesses across Ireland</p>
          </div>
        </div>
      </div>
    </footer>
  );
}