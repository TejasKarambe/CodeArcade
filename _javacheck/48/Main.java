import java.util.*;
class Main {
  public static String sortBySalary(String[][] employees) {
    // each row {name, salary}; return JSON
  }

  public static class Json {
    public static Object parse(String s){ return new P(s).val(); }
    static class P { String s; int i; P(String s){this.s=s;}
      void w(){ while(i<s.length()&&Character.isWhitespace(s.charAt(i)))i++; }
      Object val(){ w(); if(i>=s.length())return null; char c=s.charAt(i);
        if(c=='{'){ i++; LinkedHashMap<String,Object> m=new LinkedHashMap<String,Object>(); w();
          if(i<s.length()&&s.charAt(i)=='}'){i++;return m;}
          while(true){ w(); String k=String.valueOf(str()); w(); if(i<s.length()&&s.charAt(i)==':')i++;
            m.put(k,val()); w(); if(i<s.length()&&s.charAt(i)==','){i++;continue;} if(i<s.length()&&s.charAt(i)=='}')i++; break; }
          return m; }
        if(c=='['){ i++; ArrayList<Object> l=new ArrayList<Object>(); w();
          if(i<s.length()&&s.charAt(i)==']'){i++;return l;}
          while(true){ l.add(val()); w(); if(i<s.length()&&s.charAt(i)==','){i++;continue;} if(i<s.length()&&s.charAt(i)==']')i++; break; }
          return l; }
        if(c=='"') return str();
        if(s.startsWith("true",i)){i+=4;return Boolean.TRUE;}
        if(s.startsWith("false",i)){i+=5;return Boolean.FALSE;}
        if(s.startsWith("null",i)){i+=4;return null;}
        int j=i; while(j<s.length()&&"-+0123456789.eE".indexOf(s.charAt(j))>=0)j++;
        String n=s.substring(i,j); i=j;
        if(n.indexOf('.')>=0||n.indexOf('e')>=0||n.indexOf('E')>=0)return Double.parseDouble(n);
        return Long.parseLong(n); }
      String str(){ w(); StringBuilder b=new StringBuilder(); if(i<s.length()&&s.charAt(i)=='"')i++;
        while(i<s.length()){ char c=s.charAt(i++); if(c=='"')break;
          if(c=='\\'){ if(i>=s.length())break; char d=s.charAt(i++);
            if(d=='n')b.append('\n'); else if(d=='t')b.append('\t'); else if(d=='r')b.append('\r');
            else if(d=='u'&&i+4<=s.length()){ b.append((char)Integer.parseInt(s.substring(i,i+4),16)); i+=4; }
            else b.append(d); } else b.append(c); }
        return b.toString(); }
    }
    public static String stringify(Object o){ StringBuilder b=new StringBuilder(); w(b,o); return b.toString(); }
    static void w(StringBuilder b,Object o){
      if(o==null){b.append("null");return;}
      if(o instanceof String){ q(b,(String)o); return; }
      if(o instanceof Boolean||o instanceof Number){ b.append(o.toString()); return; }
      if(o.getClass().isArray()){ b.append('['); int n=java.lang.reflect.Array.getLength(o);
        for(int i=0;i<n;i++){ if(i>0)b.append(','); w(b,java.lang.reflect.Array.get(o,i)); } b.append(']'); return; }
      if(o instanceof Map){ ArrayList<Map.Entry<?,?>> es=new ArrayList<Map.Entry<?,?>>(); for(Map.Entry<?,?> e:((Map<?,?>)o).entrySet()) es.add(e);
        Collections.sort(es,new Comparator<Map.Entry<?,?>>(){public int compare(Map.Entry<?,?> x,Map.Entry<?,?> y){return String.valueOf(x.getKey()).compareTo(String.valueOf(y.getKey()));}});
        b.append('{'); for(int i=0;i<es.size();i++){ if(i>0)b.append(','); q(b,String.valueOf(es.get(i).getKey())); b.append(':');
          w(b,es.get(i).getValue()); } b.append('}'); return; }
      if(o instanceof Iterable){ b.append('['); boolean first=true; for(Object x:(Iterable<?>)o){ if(!first)b.append(','); first=false; w(b,x); } b.append(']'); return; }
      q(b,String.valueOf(o));
    }
    static void q(StringBuilder b,String s){ b.append('"'); for(int i=0;i<s.length();i++){ char c=s.charAt(i);
      if(c=='"')b.append("\\\""); else if(c=='\\')b.append("\\\\"); else if(c=='\n')b.append("\\n");
      else if(c=='\r')b.append("\\r"); else if(c=='\t')b.append("\\t"); else if(c<' ')b.append(String.format("\\u%04x",(int)c));
      else b.append(c); } b.append('"'); }
  }
  public static void main(String[] __caArgs) {
  try {
  Object __caR = sortBySalary(new String[][]{new String[]{"A","40000"},new String[]{"B","20000"}});
  String __caOut = (__caR instanceof String ? (String)__caR : Json.stringify(__caR));
  System.out.println("TEST|" + 0 + "|" + __caOut.replace('\n',' '));
  } catch(Throwable __caT) { System.out.println("TEST|" + 0 + "|ERR|" + __caT); }
  try {
  Object __caR = sortBySalary(new String[][]{new String[]{"C","35000"},new String[]{"D","10000"}});
  String __caOut = (__caR instanceof String ? (String)__caR : Json.stringify(__caR));
  System.out.println("TEST|" + 1 + "|" + __caOut.replace('\n',' '));
  } catch(Throwable __caT) { System.out.println("TEST|" + 1 + "|ERR|" + __caT); }
  }
}