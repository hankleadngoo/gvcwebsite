--
-- PostgreSQL database dump
--

-- Dumped from database version 15.3
-- Dumped by pg_dump version 15.3

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'WIN1252';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: events; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.events VALUES (1, 'SHOW 12: Mat Na', 'show-12-mat-na', 'Show thuong nien cua Cau lac bo Am nhac GVC - Cau lac bo Guitar Bach Khoa.', 'concert', 'Truong Dai hoc Bach Khoa Ha Noi', 'So 1 Dai Co Viet', 'Ha Noi', '2026-10-31 19:00:00', 'https://picsum.photos/seed/gvc-show-12/1400/500', 'published', true, '2026-07-17 10:00:01.166218');


--
-- Data for Name: ticket_types; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.ticket_types VALUES ('tt-cao', 1, 'Cao', 'Ve Cao', 70000.00, 300, 1, 10);
INSERT INTO public.ticket_types VALUES ('tt-thuong', 1, 'Thuong', 'Ve Thuong', 45000.00, 500, 5, 10);
INSERT INTO public.ticket_types VALUES ('tt-vip', 1, 'VIP', 'Ve VIP', 100000.00, 100, 32, 10);


--
-- Name: events_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.events_id_seq', 1, true);


--
-- PostgreSQL database dump complete
--

