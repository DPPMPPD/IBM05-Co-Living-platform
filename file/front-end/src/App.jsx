import React, { useEffect, useRef } from 'react'; 
import { BrowserRouter, Routes, Route, useLocation, useNavigationType, Navigate } from 'react-router-dom';
import 'react-toastify/dist/ReactToastify.css';
import "react-image-lightbox/style.css";
import './App.css';
import HomeOne from './pages/HomeOne';
import Property from './pages/Property';
import PropertyDetails from './pages/PropertyDetails';
import AddListing from './pages/AddListing';
import MapLocation from './pages/MapLocation';
import AboutUs from './pages/AboutUs';
import FaqPage from './pages/FaqPage';
import Checkout from './pages/Checkout';
import Cart from './pages/Cart';
import Login from './pages/member/Login';
import Project from './pages/Project';
import ProjectDetails from './pages/ProjectDetails';
import BlogClassic from './pages/BlogClassic';
import BlogDetails from './pages/BlogDetails';
import Contact from './pages/Contact';
import Register from './pages/member/Register';
import NotFound from './pages/NotFound';
import BuildingList from './pages/housing/BuildingList';
import RoomList from './pages/housing/RoomList';
import RoomDetail from './pages/housing/RoomDetail';
import AccountProfileTab from './pages/mypage/Profile';
import AccountPaymentTab from './pages/mypage/AccountPaymentTab';
import AccountMyPropertyTab from './pages/mypage/AccountMyPropertyTab';
import AccountAddressTab from './pages/mypage/AccountAddressTab';
import AccountMyInfoTab from './pages/mypage/AccountMyInfoTab';
import BillListTab from './pages/mypage/BillListTab';
import TotalAmountTab from './pages/mypage/TotalAmountTab';
import MyPage from './pages/mypage/MyPage';
import ChatStompConnection from './components/chat/websocket/ChatStompConnection';
import ChatButton from './components/chat/ChatButton';
import UserNotice from './pages/notice/UserNotice';
import AdminNoticeList from './admin/notice/AdminNoticeList';
import AdminNoticeDetail from './admin/notice/AdminNoticeDetail';
import AdminNoticeWrite from './admin/notice/AdminNoticeWrite';

import KakaoPayReturn from './pages/KakaoPayReturn';

import AdminBuildingList from './admin/housing/AdminBuildingList';
import AdminLayout from './admin/AdminLayout';
import AdminHousing from './admin/housing/AdminHousing';
import AdminRoomList from './admin/housing/AdminRoomList';
import AdminMemberList from './admin/member/AdminMemberList';
import AdminConList from './admin/contract/AdminConList';
import AdminConDetail from './admin/contract/AdminConDetail';
import AdminConAmountList from './admin/contract/AdminConAmountList';
import AdminConStatus from './admin/contract/AdminConStatus';

import AdminConAmount from './admin/contract/AdminConAmount';
import AdminSaleStats from './admin/contract/AdminSaleStats';
import AiBotWidget from './components/aibot/AiBotWidget';
import FacilityReservation from './pages/facility/FacilityReservation';
import AdminBuildingDetail from './admin/housing/AdminBuildingDetail';
import AdminBuildingPost from './admin/housing/AdminBuildingPost';
import AdminRoomPost from './admin/housing/AdminRoomPost';
import AdminRoomDetail from './admin/housing/AdminRoomDetail';
import AdminMonitor from './admin/dashboards/AdminMonitor';
import AdminNotificationList from './admin/notification/AdminNotificationList';
import AdminFacilityList from './admin/facility/AdminFacilityList';
import AdminFacilityForm from './admin/facility/AdminFacilityForm';
import AdminFacilityReservation from './admin/facility/AdminFacilityReservation';

function App() {

  // This code will run when i will go to item details page. it will scroll me to template top. And when i back to the previous page it will redirect me to the exact previous position.
  const Wrapper = ({ children }) => {
    const location = useLocation();
    const navigationType = useNavigationType();
    const scrollPositions = useRef({});

    useEffect(() => {
      const handleScroll = () => {
        scrollPositions.current[location.pathname] = window.scrollY;
      };

      if (navigationType === 'PUSH' || navigationType === 'REPLACE') {
        document.documentElement.scrollTo(0, 0);
      } else if (navigationType === 'POP') {
        const savedPosition = scrollPositions.current[location.pathname];
        if (savedPosition !== undefined) {
          window.scrollTo(0, savedPosition);
        }
      }

      window.addEventListener('scroll', handleScroll);
      return () => window.removeEventListener('scroll', handleScroll);
    }, [location.pathname, navigationType]);

    return children;
  };
  // This code will run when i will go to item details page. it will scroll me to template top. And when i back to the previous page it will redirect me to the exact previous position.
  
  return (
    <>
      <BrowserRouter>
        <Wrapper>
          <Routes>
            <Route path="/" element={<HomeOne />} />
            <Route path="/property" element={<Property />} />
            <Route path="/facilities" element={<FacilityReservation />} />
            <Route path="/housing/buildings" element={<BuildingList />} />
            <Route path="/housing/buildings/:buildingId/rooms" element={<RoomList />} />
            <Route path="/housing/buildings/:buildingId/rooms/:roomId" element={<RoomDetail />} />
            <Route path="/property/:title" element={<PropertyDetails />} />
            <Route path="/add-new-listing" element={<AddListing />} />
            <Route path="/map-location" element={<MapLocation />} />
            <Route path="/about-us" element={<AboutUs />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Register />} />

            <Route path="/mypage" element={<MyPage />}>
              <Route index element={<AccountProfileTab />} />
              <Route path="address" element={<AccountAddressTab />} />
              <Route path="properties" element={<AccountMyPropertyTab />} />
              <Route path="payment" element={<AccountPaymentTab />} />
              <Route path="contract" element={<AccountMyInfoTab />} />
              <Route path="total-amount" element={<TotalAmountTab />} />
              <Route path="billlist" element={<BillListTab />} />
             </Route>
            
            <Route path="/notice" element={<UserNotice />} />
            <Route path="/notice/:id" element={<UserNotice />} />
           
            <Route path="/payments/kakao/:result" element={<KakaoPayReturn />} />

            <Route path="/project" element={<Project />} />
            <Route path="/project/:title" element={<ProjectDetails />} />

            <Route path="/blog" element={<BlogClassic />} />
            <Route path="/blog/:title" element={<BlogDetails />} />

            <Route path="/contact" element={<Contact />} />

            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="/admin/member" replace />} />
              <Route path="member" element={<AdminMemberList />} />
              <Route path="notice" element={<AdminNoticeList />} />
              <Route path="notice/write" element={<AdminNoticeWrite />} />
              <Route path="notice/:id" element={<AdminNoticeDetail />} />
              <Route path="notice/:id/edit" element={<AdminNoticeWrite />} />
              
              <Route path="housing" element={<AdminHousing />}>
                  <Route index element={<Navigate to="/admin/housing/buildings" replace />} />
                  <Route path="buildings" element={<AdminBuildingList />} />
                  <Route path="rooms" element={<AdminRoomList />} />
              </Route>
              <Route path="housing/buildings/:buildingId" element={<AdminBuildingDetail />} />
              <Route path="housing/buildings/new" element={<AdminBuildingPost />} />
              <Route path="housing/rooms/new" element={<AdminRoomPost />} />
              <Route path="housing/rooms/:roomId" element={<AdminRoomDetail />} />
              <Route path="conListStatus" element={<AdminConList />} />
              <Route path="conListStatus/:contractId" element={<AdminConDetail />} />
              <Route path="conAmount" element={<AdminConAmountList />} />
              <Route path="conStatus" element={<AdminConStatus />} />
              <Route path="conAmount/:contractId" element={<AdminConAmount />} />
              <Route path="saleStats" element={<AdminSaleStats />} />

              {/*실시간 모니터링, 대쉬보드 관련*/}
              <Route path="monitor/live" element={<AdminMonitor mode="live" />} />
              <Route path="monitor/ops" element={<AdminMonitor mode="ops" />} />
              <Route path="monitor/report" element={<AdminMonitor mode="report" />} />
              <Route path="facilities" element={<AdminFacilityList />} />
              <Route path="facilities/new" element={<AdminFacilityForm />} />
              <Route path="facilities/:facilityId" element={<AdminFacilityForm />} />
              <Route path="reservation" element={<AdminFacilityReservation />} />

              {/* 나머지 메뉴 - 알림 */}
              <Route path="notification" element={<AdminNotificationList />} />
          </Route>
            <Route path="*" element={<NotFound />} />

          </Routes>
          {/* STOMP 연결 */}
          <ChatStompConnection />
          
          {/* 채팅 버튼 표시 */}
          <ChatButton />

        </Wrapper>
      </BrowserRouter>

    </>
  );
}

export default App;
