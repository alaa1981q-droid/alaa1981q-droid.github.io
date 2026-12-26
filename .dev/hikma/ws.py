#!/usr/bin/env python3
"""يحوّل نصّي «متن إيساغوجي» و«السلم المنورق» من ويكي مصدر (نص خام) إلى صيغة OpenITI ليقرأها ilm.py:
python3 -I .dev/hikma/ws.py <إيساغوجي.txt> <السلم.txt> <مجلد openiti>"""
import re,sys,os
I,S,O=sys.argv[1:];R=lambda f:open(f,encoding='utf8').read();T='[\u064B-\u0652]'
def put(n,a,L):
    d=f'{O}/ws/data/{a}/{n}';os.makedirs(d,exist_ok=True)
    open(f'{d}/{n}.Wikisource-ara1','w',encoding='utf8').write('######OpenITI#\n#META#Header#End#\n\n'+'\n'.join(L)+' PageV00P000\n') # بلا ترقيم صفحات
s=R(I);s=s[s.index('قَالَ الشَّيْخ'):s.index('{{عنوان|انْتَهى')]
s=re.sub(r'\[\[[^\]|]*\|([^\]]*)\]\]',r'\1',s);s=re.sub(r'\{\{أزرق\|([^}]*)\}\}',r'\1',s).replace('{{ص}}','صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ')
s=s.replace('وَالٍسَّ','وَالسَّ').replace('تُقًالُ','تُقَالُ').replace('حًدًّا','حَدًّا').replace('أًبْيَضُ','أَبْيَضُ')
s=re.sub(T,'',s) # حركات هذه النسخة كثيرة الخطأ
L=[]
for l in s.split('\n'):
    l=l.strip();h=re.match(r'\{\{عنوان\|(.*?)\}\}',l)
    if h: L.append('### | '+h[1]);continue
    t=re.sub(r'^[;:*]+\s*','',l)
    if not t: continue
    if l[0]==':' and L[-1][:3]!='###': L[-1]+=' '+t
    else: L.append('# '+t)
put('0663AthirDinAbhari.Isaghuji','0663AthirDinAbhari',L)
s=R(S).split('﷽')[1];L=[]
for l in s.split('\n'):
    l=l.strip().replace('ـ','');l=re.sub('\u064C\u0651(?=[\u0621-\u064A])','\u064F\u0651',l)
    h=re.match(r'==(.*?)==',l)
    if h: L.append('### | '+re.sub(T,'',h[1]).strip());continue
    m=re.match(r'\d+\s*-\s*(.*?)\s*\*{3}\s*(.*)',l)
    if m: L.append('# '+re.sub(rf'(?<=[\u064B-\u064D]),|{T},(?= )',lambda x:x[0].replace(',',''),m[1]+' … '+m[2]))
    elif l: print('؟',l)
put('0983Akhdari.Sullam','0983Akhdari',L);print(len(L))
